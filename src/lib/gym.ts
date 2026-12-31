export const TZ = "Asia/Kolkata";

export const GYM = {
  name: "La Gym",
  owner: "Prasanna Kumar",
  phone: "8374833118",
  phoneDisplay: "83748 33118",
  whatsapp: "918374833118",
  upiId: "8374833118@ybl",
  upiName: "La Gym",
  locationEn: "Beside Extramart and Gopal Reddy Statue",
  locationTe: "ఎక్స్‌ట్రామార్ట్ మరియు గోపాల్ రెడ్డి విగ్రహం పక్కన",
  trialDays: 10,
  defaultHoursEn: "5:30 AM – 10:00 PM, all days",
  defaultHoursTe: "ప్రతి రోజు ఉదయం 5:30 – రాత్రి 10:00",
};

export type Lang = "en" | "te";

export function inr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatWhen(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

export function kolkataParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
    minute: Number(parts.minute),
  };
}

/** Interpret a YYYY-MM-DD and HH:MM as India time. */
export function zonedDate(date: string, time = "00:00") {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  // IST is UTC+5:30 and does not use DST.
  return new Date(Date.UTC(y, m - 1, d, hh - 5, mm - 30, 0));
}

export function addMonths(date: Date, months: number) {
  const next = new Date(date.getTime());
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
}

export function daysBetween(from: Date, to: Date) {
  return Math.ceil((to.getTime() - from.getTime()) / 86400000);
}

export function normalizePhone(input: string) {
  const digits = input.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return digits.slice(-10);
}

export function waLink(phoneWithCountry: string, text: string) {
  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(text)}`;
}

export function upiLink(upiId: string, amount: number) {
  const params = new URLSearchParams({
    pa: upiId,
    pn: GYM.upiName,
    am: String(amount),
    cu: "INR",
  });
  return `upi://pay?${params.toString()}`;
}

export type Access = "full" | "trial" | "paywall" | "frozen" | "cancelled" | "free";

export function membershipAccess(m: {
  status: string;
  trialEndsAt: Date | null;
  endDate: Date | null;
} | null, role: string): Access {
  if (role === "ADMIN" || role === "GYM_ADMIN" || role === "SUPER_ADMIN" || role === "TRAINER") return "full";
  if (!m) return "paywall";
  const now = Date.now();
  if (m.status === "FROZEN") return "frozen";
  if (m.status === "CANCELLED") return "cancelled";
  if (m.status === "FREE") return "free";
  if (m.status === "TRIAL") {
    if (m.trialEndsAt && m.trialEndsAt.getTime() > now) return "trial";
    return "paywall";
  }
  if (m.status === "ACTIVE") {
    if (m.endDate && m.endDate.getTime() > now) return "full";
    return "paywall";
  }
  if (m.status === "EXPIRED") return "paywall";
  return "paywall";
}

export function canTrain(access: Access) {
  return access === "full" || access === "trial" || access === "free";
}
