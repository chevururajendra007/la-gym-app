import { changePasswordAction, logoutAction, sendFeedbackAction, updateProfileAction, uploadProfilePhotoAction } from "@/lib/actions";
import { storageReady } from "@/lib/storage";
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
      {query.error ? <p className="text-bad">{tx(lang, "That change was not saved.", "ఆ మార్పు సేవ్ కాలేదు.")}</p> : null}
      {user.photoUrl ? <img src={user.photoUrl} alt="" className="h-28 w-28 rounded-2xl object-cover" /> : null}
      {storageReady() ? (
        <form action={uploadProfilePhotoAction} className="card grid gap-3 p-4">
          <label className="label" htmlFor="photo">{tx(lang, "Profile photo", "ప్రొఫైల్ ఫోటో")}</label>
          <input className="field" id="photo" name="photo" type="file" accept="image/*" required />
          <button className="btn btn-gold" type="submit">{tx(lang, "Upload photo", "ఫోటో అప్‌లోడ్")}</button>
        </form>
      ) : (
        <p className="card p-4 text-mute">{tx(lang, "Photo upload is off. Storage is not configured.", "ఫోటో అప్‌లోడ్ ఆఫ్. స్టోరేజ్ సెట్ కాలేదు.")}</p>
      )}
      <p><a className="text-gold" href="/app/card">{tx(lang, "Membership card", "సభ్యత్వ కార్డు")}</a> · <a className="text-gold" href="/app/memory">{tx(lang, "Coach memory", "కోచ్ మెమరీ")}</a> · <a className="text-gold" href="/app/progress">{tx(lang, "Progress", "పురోగతి")}</a></p>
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
        <label className="label" htmlFor="gender">{tx(lang, "Gender", "లింగం")}</label>
        <select className="field" id="gender" name="gender" defaultValue={user.gender || ""}>
          <option value="">{tx(lang, "Prefer not to say", "చెప్పదలచుకోలేదు")}</option>
          <option value="FEMALE">{tx(lang, "Female", "స్త్రీ")}</option>
          <option value="MALE">{tx(lang, "Male", "పురుషుడు")}</option>
          <option value="OTHER">{tx(lang, "Other", "ఇతర")}</option>
        </select>
        <label className="label" htmlFor="foodPref">{tx(lang, "Food preference", "ఆహారం")}</label>
        <select className="field" id="foodPref" name="foodPref" defaultValue={user.foodPref || "NONVEG"}>
          <option value="VEG">Veg</option>
          <option value="EGG">Egg</option>
          <option value="NONVEG">Non-veg</option>
        </select>
        <label className="label" htmlFor="restrictions">{tx(lang, "Food restrictions", "ఆహార నియమాలు")}</label>
        <input className="field" id="restrictions" name="restrictions" defaultValue={user.restrictions} />
        <label className="label" htmlFor="budgetInr">{tx(lang, "Daily food budget, ₹", "రోజువారీ బడ్జెట్")}</label>
        <input className="field" id="budgetInr" name="budgetInr" type="number" defaultValue={user.budgetInr ?? ""} />
        <label className="flex items-center gap-2"><input type="checkbox" name="aiShareProgress" defaultChecked={user.aiShareProgress} /> {tx(lang, "Let the coach use my progress", "కోచ్ నా పురోగతి వాడొచ్చు")}</label>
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
      <form action={sendFeedbackAction} className="card grid gap-3 p-4">
        <label className="label" htmlFor="body">{tx(lang, "Feedback for your trainer", "ట్రైనర్‌కు అభిప్రాయం")}</label>
        <textarea className="field" id="body" name="body" rows={3} required />
        <button className="btn btn-ghost" type="submit">{tx(lang, "Send feedback", "పంపు")}</button>
      </form>
      <form action={logoutAction}><button className="btn btn-ghost" type="submit">{tx(lang, "Log out", "బయటకు")}</button></form>
    </div>
  );
}
