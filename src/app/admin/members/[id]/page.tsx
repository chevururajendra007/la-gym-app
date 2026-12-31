import { notFound } from "next/navigation";
import { assignTrainerAction, membershipStatusAction, setMemberActiveAction, updateMemberAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function MemberDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ password?: string; saved?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const lang = await getLang();
  const member = await prisma.user.findUnique({
    where: { id },
    include: { membership: { include: { plan: true } }, payments: { orderBy: { createdAt: "desc" }, take: 5 } },
  });
  if (!member || member.role !== "MEMBER") notFound();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{member.name} {member.isDemo ? <span className="badge-demo">Demo</span> : null}</h1>
      <p className="text-mute">{member.membershipCode} · {member.active ? "Active account" : "Deactivated"}</p>
      <p><a className="text-gold" href={`/admin/members/${member.id}/card`}>Membership card</a></p>
      {query.password ? <p className="card p-4 text-gold">{tx(lang, "Temporary password", "తాత్కాలిక పాస్‌వర్డ్")}: {query.password}</p> : null}
      <p className="text-mute">{member.phone} · {member.membership?.status} {member.membership?.plan ? `· ${member.membership.plan.nameEn}` : ""} {member.membership?.endDate ? `· ${formatWhen(member.membership.endDate)}` : ""}</p>
      <form action={updateMemberAction} className="card grid gap-3 p-4 md:grid-cols-2">
        <input type="hidden" name="id" value={member.id} />
        <input className="field md:col-span-2" name="name" defaultValue={member.name} aria-label="Name" />
        <input className="field" name="age" type="number" defaultValue={member.age ?? ""} aria-label="Age" />
        <input className="field" name="heightCm" type="number" defaultValue={member.heightCm ?? ""} aria-label="Height" />
        <input className="field" name="weightKg" type="number" step="0.1" defaultValue={member.weightKg ?? ""} aria-label="Weight" />
        <select className="field" name="goal" defaultValue={member.goal} aria-label="Goal">
          <option value="HEALTH">Health</option>
          <option value="FAT_LOSS">Fat loss</option>
          <option value="MUSCLE">Muscle</option>
          <option value="STRENGTH">Strength</option>
        </select>
        <select className="field" name="level" defaultValue={member.level} aria-label="Level">
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
        <input className="field md:col-span-2" name="motto" defaultValue={member.motto} aria-label="Motto" />
        <textarea className="field md:col-span-2" name="injuries" defaultValue={member.injuries} aria-label="Injuries" />
        <button className="btn btn-gold" type="submit">{tx(lang, "Save", "సేవ్")}</button>
      </form>
      <form action={setMemberActiveAction} className="flex gap-2">
        <input type="hidden" name="id" value={member.id} />
        <input type="hidden" name="active" value={member.active ? "0" : "1"} />
        <button className="btn btn-ghost" type="submit">{member.active ? "Deactivate" : "Reactivate"}</button>
      </form>
      <form action={assignTrainerAction} className="card flex flex-wrap gap-2 p-4">
        <input type="hidden" name="userId" value={member.id} />
        <input className="field" name="trainerId" placeholder="Trainer user id" defaultValue={member.trainerId ?? ""} />
        <button className="btn btn-gold" type="submit">Assign trainer</button>
      </form>
      <div className="flex flex-wrap gap-2">
        {["FROZEN", "CANCELLED", "ACTIVE"].map((status) => (
          <form key={status} action={membershipStatusAction}>
            <input type="hidden" name="userId" value={member.id} />
            <input type="hidden" name="status" value={status} />
            <button className="btn btn-ghost" type="submit">{status}</button>
          </form>
        ))}
      </div>
    </div>
  );
}
