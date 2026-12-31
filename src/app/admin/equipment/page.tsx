import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function AdminEquipment() {
  await requireAdmin();
  const lang = await getLang();
  const items = await prisma.equipment.findMany({ orderBy: { sort: "asc" } });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">{tx(lang, "Equipment", "పరికరాలు")}</h1>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={`/admin/equipment/${item.id}`} className="card flex gap-3 p-3">
              <img src={item.photo} alt="" className="h-20 w-24 rounded-xl object-cover" />
              <span>
                <span className="block font-bold">{item.nameEn}</span>
                <span className="text-sm text-mute">{item.nameTe}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
