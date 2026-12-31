import Link from "next/link";
import { markAlertsAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function AlertsPage() {
  await requireAdmin();
  const lang = await getLang();
  const rows = await prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 40 });
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-extrabold">{tx(lang, "Alerts", "అలర్ట్స్")}</h1>
        <form action={markAlertsAction}><button className="btn btn-ghost" type="submit">{tx(lang, "Mark read", "చదివాను")}</button></form>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.id} className="card px-4 py-3">
            <Link href={row.href} className={row.read ? "text-mute" : "text-gold"}>
              <span className="block font-bold">{lang === "te" ? row.titleTe : row.titleEn}</span>
              <span className="text-sm">{lang === "te" ? row.bodyTe : row.bodyEn} · {formatWhen(row.createdAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
