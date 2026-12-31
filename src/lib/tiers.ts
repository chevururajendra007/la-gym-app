export type Tier = "FREE" | "TRIAL" | "MONTHLY" | "PREMIUM";

export function tierOf(membership: { status: string; tier?: string | null; trialEndsAt: Date | null; endDate: Date | null } | null, role: string): Tier {
  if (role !== "MEMBER") return "PREMIUM";
  if (!membership) return "FREE";
  if (membership.status === "FROZEN" || membership.status === "CANCELLED") return "FREE";
  if (membership.tier === "PREMIUM" && membership.status === "ACTIVE" && membership.endDate && membership.endDate.getTime() > Date.now()) return "PREMIUM";
  if (membership.status === "ACTIVE" && membership.endDate && membership.endDate.getTime() > Date.now()) return "MONTHLY";
  if (membership.status === "TRIAL" && membership.trialEndsAt && membership.trialEndsAt.getTime() > Date.now()) return "TRIAL";
  return "FREE";
}

export function aiDailyLimit(tier: Tier) {
  if (tier === "FREE") return 5;
  if (tier === "TRIAL") return 20;
  if (tier === "MONTHLY") return 60;
  return 200;
}

export function canUseDiet(tier: Tier) {
  return tier === "TRIAL" || tier === "MONTHLY" || tier === "PREMIUM";
}

export function canBookTrainer(tier: Tier) {
  return tier === "PREMIUM" || tier === "TRIAL";
}

export function canSeeWeeklyReport(tier: Tier) {
  return tier === "PREMIUM";
}
