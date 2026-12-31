import Link from "next/link";
import { CartForm } from "@/components/kitchen-client";
import { LangToggle } from "@/components/chrome";
import { currentUser } from "@/lib/auth";
import { pricedMenu } from "@/lib/menu";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Kitchen cart" };

export default async function CartPage({ searchParams }: { searchParams: Promise<{ sent?: string; wa?: string; error?: string }> }) {
  const lang = await getLang();
  const query = await searchParams;
  const user = await currentUser();
  const menu = await pricedMenu();
  return (
    <div className="min-h-screen bg-[#fff8ef] text-[#14241c]">
      <header className="flex items-center justify-between bg-[#12382c] px-4 py-3 text-[#fff8ef]">
        <Link href="/kitchen" className="font-bold">{tx(lang, "Menu", "మెనూ")}</Link>
        <LangToggle lang={lang} />
      </header>
      <main id="main" className="mx-auto max-w-xl px-4 py-6">
        {query.error ? <p className="mb-3 text-red-700" role="alert">{tx(lang, "Add a name, phone and at least one item.", "పేరు, ఫోన్, కనీసం ఒక అంశం పెట్టండి.")}</p> : null}
        <CartForm lang={lang} menu={menu} name={user?.name ?? ""} phone={user?.phone ?? ""} sentWa={query.sent ? query.wa || "" : ""} />
      </main>
    </div>
  );
}
