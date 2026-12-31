import { deleteMemoryAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function MemoryPage() {
  const user = await requireUser();
  const lang = await getLang();
  const notes = await prisma.aiMemory.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Coach memory", "కోచ్ మెమరీ")}</h1>
      <p className="text-mute">{tx(lang, "These notes are yours. Delete any note you do not want kept.", "ఈ నోట్లు మీవి. వద్దనుకున్నవి తొలగించండి.")}</p>
      {notes.map((note) => (
        <article key={note.id} className="card flex items-start justify-between gap-3 p-4">
          <p>{note.note}</p>
          <form action={deleteMemoryAction}>
            <input type="hidden" name="id" value={note.id} />
            <button className="btn btn-ghost min-h-10" type="submit">{tx(lang, "Delete", "తొలగించు")}</button>
          </form>
        </article>
      ))}
      {notes.length === 0 ? <p className="text-mute">{tx(lang, "No saved notes.", "నోట్లు లేవు.")}</p> : null}
    </div>
  );
}
