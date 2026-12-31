import Link from "next/link";
import { createEquipmentAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { storageReady } from "@/lib/storage";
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
      <form action={createEquipmentAction} className="card mt-4 grid gap-2 p-4">
        <input className="field" name="nameEn" placeholder="English name" required />
        <input className="field" name="nameTe" placeholder="Telugu name" />
        <input className="field" name="slug" placeholder="slug" />
        <input className="field" name="musclesEn" placeholder="Muscles" />
        <input className="field" name="photoUrl" placeholder="Photo path, only an original gym photo" />
        {storageReady() ? <input className="field" name="photo" type="file" accept="image/*" /> : <p className="text-mute">Photo upload is off. Storage is not configured. Paste a path to an original photo already in the app.</p>}
        <button className="btn btn-gold" type="submit">Add equipment</button>
      </form>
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
