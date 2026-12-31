import type { BuiltPlan } from "./catalog";
import { VIDEOS, type VideoKey } from "./catalog";
import { prisma } from "./db";

export async function saveBuiltPlan(userId: string | null, plan: BuiltPlan, isTemplate: boolean) {
  const equipment = await prisma.equipment.findMany();
  const bySlug = new Map(equipment.map((item) => [item.slug, item]));
  if (userId) {
    await prisma.workoutPlan.deleteMany({ where: { userId, isTemplate: false } });
  }
  return prisma.workoutPlan.create({
    data: {
      userId,
      isTemplate,
      level: plan.level,
      goal: plan.goal,
      nameEn: plan.nameEn,
      nameTe: plan.nameTe,
      summaryEn: plan.summaryEn,
      summaryTe: plan.summaryTe,
      days: {
        create: plan.days.map((day, dayIndex) => ({
          order: dayIndex,
          nameEn: day.nameEn,
          nameTe: day.nameTe,
          exercises: {
            create: day.exercises.map((exercise, index) => {
              const video = exercise.video ? VIDEOS[exercise.video as VideoKey] : undefined;
              return {
                order: index,
                equipmentId: bySlug.get(exercise.slug)?.id,
                nameEn: exercise.nameEn,
                nameTe: exercise.nameTe,
                sets: exercise.sets,
                reps: exercise.reps,
                restSec: exercise.restSec,
                videoUrl: video?.url ?? "",
                videoTitle: video?.title ?? "",
                videoChannel: video?.channel ?? "",
              };
            }),
          },
        })),
      },
    },
    include: { days: { include: { exercises: { include: { equipment: true } } }, orderBy: { order: "asc" } } },
  });
}

export const planInclude = {
  days: {
    orderBy: { order: "asc" as const },
    include: {
      exercises: {
        orderBy: { order: "asc" as const },
        include: { equipment: true },
      },
    },
  },
};

export async function memberPlan(userId: string, level: string) {
  const personal = await prisma.workoutPlan.findFirst({
    where: { userId, isTemplate: false },
    orderBy: { createdAt: "desc" },
    include: planInclude,
  });
  if (personal) return personal;
  return prisma.workoutPlan.findFirst({
    where: { isTemplate: true, level },
    include: planInclude,
  });
}
