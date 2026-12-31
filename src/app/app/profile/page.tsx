import { changePasswordAction, logoutAction, updateProfileAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const user = await requireUser();
  const lang = await getLang();
  const query = await searchParams;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Profile", "ప్రొఫైల్")}</h1>
      {query.saved ? <p className="text-good">{tx(lang, "Saved.", "సేవ్ అయింది.")}</p> : null}
      {query.error ? <p className="text-bad">{tx(lang, "Password was not changed.", "పాస్‌వర్డ్ మారలేదు.")}</p> : null}
      <form action={updateProfileAction} className="card grid gap-3 p-4">
        <label className="label" htmlFor="name">{tx(lang, "Name", "పేరు")}</label>
        <input className="field" id="name" name="name" defaultValue={user.name} required />
        <label className="label" htmlFor="age">{tx(lang, "Age", "వయసు")}</label>
        <input className="field" id="age" name="age" type="number" defaultValue={user.age ?? ""} />
        <label className="label" htmlFor="heightCm">{tx(lang, "Height, cm", "ఎత్తు, సెం.మీ.")}</label>
        <input className="field" id="heightCm" name="heightCm" type="number" defaultValue={user.heightCm ?? ""} />
        <label className="label" htmlFor="weightKg">{tx(lang, "Weight, kg", "బరువు, కిలోలు")}</label>
        <input className="field" id="weightKg" name="weightKg" type="number" step="0.1" defaultValue={user.weightKg ?? ""} />
        <label className="label" htmlFor="goal">{tx(lang, "Goal", "లక్ష్యం")}</label>
        <select className="field" id="goal" name="goal" defaultValue={user.goal}>
          <option value="FAT_LOSS">{tx(lang, "Fat loss", "కొవ్వు తగ్గడం")}</option>
          <option value="MUSCLE">{tx(lang, "Muscle", "కండ")}</option>
          <option value="STRENGTH">{tx(lang, "Strength", "బలం")}</option>
          <option value="HEALTH">{tx(lang, "General health", "మొత్తం ఆరోగ్యం")}</option>
        </select>
        <label className="label" htmlFor="level">{tx(lang, "Level", "స్థాయి")}</label>
        <select className="field" id="level" name="level" defaultValue={user.level}>
          <option value="BEGINNER">{tx(lang, "Beginner", "కొత్తవారు")}</option>
          <option value="INTERMEDIATE">{tx(lang, "Intermediate", "మధ్యస్థం")}</option>
          <option value="ADVANCED">{tx(lang, "Advanced", "అధునాతనం")}</option>
        </select>
        <label className="label" htmlFor="weeklyGoal">{tx(lang, "Workouts per week", "వారానికి వ్యాయామాలు")}</label>
        <select className="field" id="weeklyGoal" name="weeklyGoal" defaultValue={user.weeklyGoal}>
          {[2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <label className="label" htmlFor="motto">{tx(lang, "Motto", "నినాదం")}</label>
        <input className="field" id="motto" name="motto" defaultValue={user.motto} />
        <label className="label" htmlFor="injuries">{tx(lang, "Injuries", "గాయాలు")}</label>
        <textarea className="field" id="injuries" name="injuries" rows={3} defaultValue={user.injuries} />
        <button className="btn btn-gold" type="submit">{tx(lang, "Save", "సేవ్")}</button>
      </form>
      <form action={changePasswordAction} className="card grid gap-3 p-4">
        <h2 className="font-bold">{tx(lang, "Password", "పాస్‌వర్డ్")}</h2>
        <input className="field" name="current" type="password" placeholder={tx(lang, "Current", "ప్రస్తుతం")} required />
        <input className="field" name="nextPassword" type="password" minLength={6} placeholder={tx(lang, "New", "కొత్తది")} required />
        <button className="btn btn-ghost" type="submit">{tx(lang, "Change password", "పాస్‌వర్డ్ మార్చు")}</button>
      </form>
      <form action={logoutAction}><button className="btn btn-ghost" type="submit">{tx(lang, "Log out", "బయటకు")}</button></form>
    </div>
  );
}
