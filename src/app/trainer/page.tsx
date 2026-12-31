import Link from "next/link";
import { trainerReplyAction } from "@/lib/actions";
import { requireTrainer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function TrainerHome() {
  const trainer = await requireTrainer();
  const lang = await getLang();
  const feedback = await prisma.feedback.findMany({ where: { reply: "" }, include: { user: true }, orderBy: { createdAt: "desc" }, take: 10 });
  const members = await prisma.user.findMany({
    where: { role: "MEMBER", OR: [{ trainerId: trainer.id }, { trainerId: null }] },
    include: { membership: { include: { plan: true } } },
    orderBy: { name: "asc" },
    take: 40,
  });
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Trainer desk", "ట్రైనర్ డెస్క్")}</h1>
      <section className="card p-4">
        <h2 className="font-bold">{tx(lang, "Member feedback", "సభ్యుల అభిప్రాయం")}</h2>
        {feedback.map((item) => (
          <form key={item.id} action={trainerReplyAction} className="mt-2 grid gap-2">
            <p className="text-sm">{item.user.name}: {item.body}</p>
            <input type="hidden" name="id" value={item.id} />
            <input className="field" name="reply" placeholder="Reply" required />
            <button className="btn btn-ghost" type="submit">Reply</button>
          </form>
        ))}
        {feedback.length === 0 ? <p className="text-sm text-mute">No open feedback.</p> : null}
      </section>
      <p className="text-mute">{tx(lang, "Members you can coach. Open a member to see progress.", "మీరు కోచ్ చేయగల సభ్యులు.")}</p>
      <ul className="flex flex-col gap-2">
        {members.map((member) => (
          <li key={member.id}>
            <Link className="card block px-4 py-3" href={`/trainer/members/${member.id}`}>
              <p className="font-bold">{member.name} {member.isDemo ? <span className="badge-demo">Demo</span> : null}</p>
              <p className="text-sm text-mute">{member.phone} · {member.membership?.status || "—"} · {member.goal}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
