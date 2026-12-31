import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function MorePage() {
  await requireAdmin();
  const lang = await getLang();
  const links = [
    ["/admin/equipment", tx(lang, "Equipment", "పరికరాలు")],
    ["/admin/plans", tx(lang, "Workout plans", "వ్యాయామ ప్లాన్లు")],
    ["/admin/kitchen", tx(lang, "Sharvai orders", "షార్వాయ్ ఆర్డర్లు")],
    ["/admin/settings", tx(lang, "Settings", "సెట్టింగ్స్")],
    ["/admin/notifications", tx(lang, "Alerts", "అలర్ట్స్")],
    ["/app", tx(lang, "Member view", "సభ్యుడి వీక్షణ")],
  ];
  return (
    <div>
      <h1 className="text-4xl font-extrabold">{tx(lang, "More", "మరిన్ని")}</h1>
      <ul className="mt-4 flex flex-col gap-2">
        {links.map(([href, label]) => (
          <li key={href}><Link className="btn btn-ghost w-full" href={href}>{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
