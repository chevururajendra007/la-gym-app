"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { placeOrderAction } from "@/lib/actions";
import type { MenuItem } from "@/lib/kitchen";
import { MENU_GROUPS, proteinLine } from "@/lib/kitchen";
import type { Lang } from "@/lib/gym";
import { inr } from "@/lib/gym";
import { tx } from "@/lib/i18n";

const KEY = "sharvai-cart";

type Line = { id: string; qty: number };

function readCart(): Line[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]") as Line[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useCart() {
  const [lines, setLines] = useState<Line[]>([]);
  useEffect(() => setLines(readCart()), []);
  function save(next: Line[]) {
    setLines(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }
  function add(id: string) {
    const next = readCart();
    const row = next.find((line) => line.id === id);
    if (row) row.qty += 1;
    else next.push({ id, qty: 1 });
    save(next);
  }
  function setQty(id: string, qty: number) {
    const next = readCart().map((line) => (line.id === id ? { ...line, qty } : line)).filter((line) => line.qty > 0);
    save(next);
  }
  function clear() {
    save([]);
  }
  return { lines, add, setQty, clear };
}

export function MenuBrowser({
  lang,
  target,
  menu,
}: {
  lang: Lang;
  target: number | null;
  menu: MenuItem[];
}) {
  const { lines, add } = useCart();
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  return (
    <div className="flex flex-col gap-8">
      {MENU_GROUPS.map((group) => {
        const items = menu.filter((item) => item.group === group.id);
        if (!items.length) return null;
        return (
          <section key={group.id}>
            <h2 className="mb-3 text-2xl font-extrabold text-[#12382c]">{lang === "te" ? group.te : group.en}</h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {items.map((item) => (
                <li key={item.id} className="rounded-3xl bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#12382c]">{lang === "te" ? item.nameTe : item.nameEn}</h3>
                      <p className="text-sm text-[#3d5348]">{lang === "te" ? item.detailTe : item.detailEn}</p>
                    </div>
                    <p className="shrink-0 text-lg font-extrabold text-[#ef6c1a]">
                      {item.fromPrice ? tx(lang, "from ", "నుంచి ") : ""}
                      {inr(item.priceInr)}
                    </p>
                  </div>
                  {item.protein ? <p className="mt-2 text-sm font-semibold text-[#146046]">{proteinLine(lang, item, target)}</p> : null}
                  <button className="btn btn-leaf mt-3 w-full" type="button" onClick={() => add(item.id)}>
                    {tx(lang, "Add", "జోడించు")}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <a href="/kitchen/cart" className="btn btn-leaf sticky bottom-4">
        {tx(lang, "Cart", "కార్ట్")} {count > 0 ? `(${count})` : ""}
      </a>
    </div>
  );
}

export function CartForm({
  lang,
  menu,
  name,
  phone,
  sentWa,
}: {
  lang: Lang;
  menu: MenuItem[];
  name: string;
  phone: string;
  sentWa: string;
}) {
  const { lines, setQty, clear } = useCart();
  const router = useRouter();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const rows = lines
    .map((line) => {
      const item = menu.find((entry) => entry.id === line.id);
      return item ? { item, qty: line.qty } : null;
    })
    .filter((row): row is { item: MenuItem; qty: number } => Boolean(row));
  const subtotal = rows.reduce((sum, row) => sum + row.item.priceInr * row.qty, 0);
  if (sentWa) {
    return (
      <div className="rounded-3xl bg-white p-5">
        <h1 className="text-2xl font-extrabold text-[#12382c]">{tx(lang, "Order saved", "ఆర్డర్ సేవ్ అయింది")}</h1>
        <p className="mt-2 text-[#3d5348]">{tx(lang, "The kitchen can see it. Send the same order on WhatsApp.", "కిచెన్‌కు ఇక్కడ కనిపిస్తుంది. అదే ఆర్డర్ WhatsAppలో పంపండి.")}</p>
        <a className="btn btn-leaf mt-4" href={sentWa}>{tx(lang, "Order on WhatsApp", "WhatsAppలో ఆర్డర్")}</a>
        <button className="btn mt-2 w-full border border-[#12382c]" type="button" onClick={() => { clear(); router.push("/kitchen"); }}>
          {tx(lang, "Back to menu", "మెనూకి")}
        </button>
      </div>
    );
  }
  if (!rows.length) {
    return <p className="rounded-3xl bg-white p-5 text-[#12382c]">{tx(lang, "Your cart is empty.", "కార్ట్ ఖాళీగా ఉంది.")} <a className="font-bold text-[#ef6c1a]" href="/kitchen">{tx(lang, "See the menu", "మెనూ చూడండి")}</a></p>;
  }
  return (
    <form action={placeOrderAction} className="flex flex-col gap-3 rounded-3xl bg-white p-5 text-[#12382c]">
      <h1 className="text-2xl font-extrabold">{tx(lang, "Your order", "మీ ఆర్డర్")}</h1>
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.item.id} className="flex items-center justify-between gap-2">
            <span>{lang === "te" ? row.item.nameTe : row.item.nameEn}</span>
            <span className="flex items-center gap-2">
              <button type="button" className="min-h-11 min-w-11 rounded-full bg-[#12382c] text-white" onClick={() => setQty(row.item.id, row.qty - 1)} aria-label="less">−</button>
              <span>{row.qty}</span>
              <button type="button" className="min-h-11 min-w-11 rounded-full bg-[#12382c] text-white" onClick={() => setQty(row.item.id, row.qty + 1)} aria-label="more">+</button>
              <strong>{inr(row.item.priceInr * row.qty)}</strong>
            </span>
          </li>
        ))}
      </ul>
      <p className="font-bold">{tx(lang, "Food total", "ఆహారం")} {inr(subtotal)}. {tx(lang, "10% off if the date is tomorrow or later. ₹50 off a first order. The kitchen confirms the final bill.", "రేపు లేదా తర్వాతైతే 10% తగ్గింపు. మొదటి ఆర్డర్‌కు ₹50 తగ్గింపు. చివరి బిల్లు కిచెన్ చెబుతుంది.")}</p>
      <input type="hidden" name="lines" value={JSON.stringify(lines)} />
      <label className="label text-[#3d5348]" htmlFor="k-name">{tx(lang, "Name", "పేరు")}</label>
      <input className="field" id="k-name" name="name" required defaultValue={name} />
      <label className="label text-[#3d5348]" htmlFor="k-phone">{tx(lang, "Phone", "ఫోన్")}</label>
      <input className="field" id="k-phone" name="phone" required inputMode="tel" defaultValue={phone} />
      <label className="label text-[#3d5348]" htmlFor="k-date">{tx(lang, "Date", "తేదీ")}</label>
      <input className="field" id="k-date" name="forDate" type="date" required defaultValue={today} />
      <label className="label text-[#3d5348]" htmlFor="k-mode">{tx(lang, "How", "ఎలా")}</label>
      <select className="field" id="k-mode" name="fulfillment" defaultValue="TAKEAWAY">
        <option value="TAKEAWAY">{tx(lang, "Takeaway", "టేక్‌అవే")}</option>
        <option value="DELIVERY">{tx(lang, "Door delivery", "డోర్ డెలివరీ")}</option>
      </select>
      <label className="label text-[#3d5348]" htmlFor="k-address">{tx(lang, "Address, if delivery", "డెలివరీ అయితే చిరునామా")}</label>
      <textarea className="field" id="k-address" name="address" rows={2} />
      <label className="label text-[#3d5348]" htmlFor="k-note">{tx(lang, "Note", "నోట్")}</label>
      <input className="field" id="k-note" name="note" />
      <label className="flex min-h-12 items-center gap-2 font-semibold">
        <input type="checkbox" name="sample" className="h-5 w-5" />
        {tx(lang, "Request the free sample", "ఫ్రీ శాంపిల్ కావాలి")}
      </label>
      <p className="text-sm">{tx(lang, "Breakfast: order at least 30 minutes ahead. Lunch: at least 2 hours ahead. Pay cash or PhonePe when it arrives.", "బ్రేక్‌ఫాస్ట్ 30 నిమిషాల ముందు, లంచ్ 2 గంటల ముందు చెప్పండి. డబ్బులు చేతికి అందాకే, క్యాష్ లేదా ఫోన్‌పే.")}</p>
      <button className="btn btn-leaf" type="submit">{tx(lang, "Order on WhatsApp", "WhatsAppలో ఆర్డర్")}</button>
    </form>
  );
}
