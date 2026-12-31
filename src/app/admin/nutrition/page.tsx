import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function AdminNutritionPage() {
  await requireAdmin();
  const lang = await getLang();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Nutrition", "పోషణ")}</h1>
      <p className="text-mute">{tx(lang, "Member targets use profile height, weight, age and goal. Kitchen orders stay on the kitchen desk.", "సభ్యుల లక్ష్యాలు ప్రొఫైల్ నుంచి. కిచెన్ ఆర్డర్లు కిచెన్ డెస్క్‌లో ఉంటాయి.")}</p>
      <Link className="btn btn-gold" href="/admin/kitchen">{tx(lang, "Kitchen orders", "కిచెన్ ఆర్డర్లు")}</Link>
      <Link className="btn btn-ghost" href="/kitchen">{tx(lang, "Open public menu", "మెనూ తెరవండి")}</Link>
    </div>
  );
}
