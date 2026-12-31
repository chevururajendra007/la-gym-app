import { kitchenStatusAction, saveMenuPriceAction } from "@/lib/actions";
import { MENU } from "@/lib/kitchen";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatWhen, inr } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

type Line = { nameEn?: string; nameTe?: string; qty?: number; unitInr?: number };

export default async function AdminKitchen() {
  await requireAdmin();
  const lang = await getLang();
  const orders = await prisma.kitchenOrder.findMany({ orderBy: { createdAt: "desc" }, take: 40 });
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-4xl font-extrabold">Sharvai</h1>
      <section className="card p-4">
        <h2 className="font-bold">Menu prices</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {MENU.slice(0, 8).map((item) => (
            <li key={item.id}>
              <form action={saveMenuPriceAction} className="flex flex-wrap gap-2">
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="nameEn" value={item.nameEn} />
                <span className="min-w-40">{item.nameEn}</span>
                <input className="field max-w-28" name="priceInr" type="number" defaultValue={item.priceInr} />
                <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked /> Active</label>
                <button className="btn btn-ghost min-h-10" type="submit">Save</button>
              </form>
            </li>
          ))}
        </ul>
      </section>
      {orders.map((order) => {
        const items = Array.isArray(order.items) ? (order.items as Line[]) : [];
        return (
          <article key={order.id} className="card p-4">
            <p className="font-bold">{order.name} · {order.phone}</p>
            <p className="text-sm text-mute">{order.fulfillment} · {formatWhen(order.forDate)} · {order.status} · {inr(order.totalInr)}</p>
            {order.address ? <p className="text-sm">{order.address}</p> : null}
            <ul className="mt-2 text-sm">
              {items.map((item, index) => <li key={index}>{item.qty} × {lang === "te" ? item.nameTe : item.nameEn}</li>)}
            </ul>
            {order.wantSample ? <p className="text-sm text-gold">{tx(lang, "Free sample", "ఫ్రీ శాంపిల్")}</p> : null}
            <div className="mt-2 flex gap-2">
              {["SEEN", "DONE", "CANCELLED"].map((status) => (
                <form key={status} action={kitchenStatusAction}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value={status} />
                  <button className="btn btn-ghost" type="submit">{status}</button>
                </form>
              ))}
            </div>
          </article>
        );
      })}
      {orders.length === 0 ? <p className="text-mute">{tx(lang, "No orders yet.", "ఇంకా ఆర్డర్లు లేవు.")}</p> : null}
    </div>
  );
}
