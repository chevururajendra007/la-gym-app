import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { Paywall, VideoFrame } from "@/components/media";
import { prisma } from "@/lib/db";
import { canTrain, membershipAccess } from "@/lib/gym";
import { getLang } from "@/lib/lang";
import { planInclude } from "@/lib/plans";

export default async function WorkoutDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const lang = await getLang();
  if (!canTrain(membershipAccess(user.membership, user.role))) return <Paywall lang={lang} />;
  const plan = await prisma.workoutPlan.findFirst({
    where: { id, OR: [{ isTemplate: true }, { userId: user.id }] },
    include: planInclude,
  });
  if (!plan) notFound();
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-4xl font-extrabold">{lang === "te" ? plan.nameTe : plan.nameEn}</h1>
        <p className="mt-2 text-mute">{lang === "te" ? plan.summaryTe : plan.summaryEn}</p>
      </div>
      {plan.days.map((day) => (
        <section key={day.id}>
          <h2 className="text-2xl font-bold">{lang === "te" ? day.nameTe : day.nameEn}</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {day.exercises.map((exercise) => {
              const photo = exercise.equipment?.photo;
              const videoUrl = exercise.videoUrl || exercise.equipment?.videoUrl || "";
              const videoTitle = exercise.videoTitle || exercise.equipment?.videoTitle || exercise.nameEn;
              const channel = exercise.videoChannel || exercise.equipment?.videoChannel || "";
              return (
                <li key={exercise.id} className="card overflow-hidden">
                  {photo ? <img src={photo} alt={lang === "te" ? exercise.nameTe : exercise.nameEn} className="h-44 w-full object-cover" /> : null}
                  <div className="p-4">
                    <h3 className="text-xl font-bold">{lang === "te" ? exercise.nameTe : exercise.nameEn}</h3>
                    <p className="text-gold">{exercise.sets} × {exercise.reps}{exercise.restSec ? ` · ${exercise.restSec}s` : ""}</p>
                    {videoUrl ? (
                      <div className="mt-3">
                        <p className="mb-1 text-sm text-mute">{videoTitle} · {channel}</p>
                        <VideoFrame url={videoUrl} title={videoTitle} />
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
