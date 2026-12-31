import { requireUser } from "@/lib/auth";
import { CoachChat } from "@/components/coach-chat";
import { Paywall } from "@/components/media";
import { canTrain, membershipAccess } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function CoachPage() {
  const user = await requireUser();
  const lang = await getLang();
  if (!canTrain(membershipAccess(user.membership, user.role))) return <Paywall lang={lang} />;
  return (
    <div>
      <h1 className="mb-3 text-4xl font-extrabold">{tx(lang, "Coach", "కోచ్")}</h1>
      <CoachChat lang={lang} name={user.name.split(" ")[0]} />
    </div>
  );
}
