import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { isDemoStore, prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function MembersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const lang = await getLang();
  const query = (await searchParams).q?.trim() || "";
  const text = isDemoStore()
    ? { contains: query }
    : { contains: query, mode: "insensitive" as const };
  const members = await prisma.user.findMany({
    where: {
      role: "MEMBER",
      ...(query
        ? { OR: [{ name: text }, { phone: { contains: query } }, { email: text }] }
        : {}),
    },
    include: { membership: { include: { plan: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-4xl font-extrabold">{tx(lang, "Members", "సభ్యులు")}</h1>
        <Link className="btn btn-gold" href="/admin/members/new">{tx(lang, "Add", "చేర్చు")}</Link>
      </div>
      <form>
        <label className="sr-only" htmlFor="q">{tx(lang, "Search", "వెతకండి")}</label>
        <input className="field" id="q" name="q" defaultValue={query} placeholder={tx(lang, "Name or phone", "పేరు లేదా ఫోన్")} />
      </form>
      <p className="text-mute">{members.length}</p>
      <ul className="flex flex-col gap-2">
        {members.map((member) => (
          <li key={member.id}>
            <Link href={`/admin/members/${member.id}`} className="card block px-4 py-3">
              <p className="font-bold">{member.name}</p>
              <p className="text-sm text-mute">{member.phone} · {member.membership?.status} {member.membership?.plan ? `· ${member.membership.plan.nameEn}` : ""}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
