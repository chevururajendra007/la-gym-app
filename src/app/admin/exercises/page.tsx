import { requireAdmin } from "@/lib/auth";
import { saveExerciseDemoAction, uploadExerciseVideoAction } from "@/lib/actions";
import { storageReady } from "@/lib/storage";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function AdminExercisesPage() {
  await requireAdmin();
  const lang = await getLang();
  const exercises = await prisma.exercise.findMany({ orderBy: { sort: "asc" } });
  const blobReady = storageReady();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Exercises", "వ్యాయామాలు")}</h1>
      <p className="text-mute">
        {blobReady
          ? tx(lang, "Paste a licensed clip URL, or upload later when storage is connected.", "లైసెన్స్ క్లిప్ URL ఇవ్వండి.")
          : tx(lang, "Video file upload needs BLOB_READ_WRITE_TOKEN. Until then, paste a licensed clip URL. YouTube links are rejected.", "ఫైల్ అప్‌లోడ్‌కు BLOB_READ_WRITE_TOKEN కావాలి. YouTube లింకులు తీసుకోము.")}
      </p>
      <ul className="flex flex-col gap-3">
        {exercises.map((item) => (
          <li key={item.id} className="card p-4">
            <p className="font-bold">{item.nameEn}</p>
            <p className="text-sm text-mute">{item.demoStatus === "licensed" ? item.demoSource : tx(lang, "Demonstration coming soon", "డెమో త్వరలో")}</p>
            <form action={saveExerciseDemoAction} className="mt-3 grid gap-2">
              <input type="hidden" name="id" value={item.id} />
              <input className="field" name="demoUrl" placeholder="https://..." defaultValue={item.demoUrl} />
              <input className="field" name="demoSource" placeholder="Source" defaultValue={item.demoSource} />
              <input className="field" name="demoLicense" placeholder="License" defaultValue={item.demoLicense} />
              <button className="btn btn-gold" type="submit">{tx(lang, "Save demo", "డెమో సేవ్")}</button>
            </form>
            {blobReady ? (
              <form action={uploadExerciseVideoAction} className="mt-2 grid gap-2">
                <input type="hidden" name="id" value={item.id} />
                <input className="field" name="video" type="file" accept="video/*" required />
                <input className="field" name="demoSource" placeholder="Source" required />
                <input className="field" name="demoLicense" placeholder="License" required />
                <button className="btn btn-ghost" type="submit">Upload video</button>
              </form>
            ) : <p className="mt-2 text-sm text-mute">Video upload is off. Storage is not configured.</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
