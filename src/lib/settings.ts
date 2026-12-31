import { prisma } from "./db";
import { GYM, normalizePhone } from "./gym";

export async function getSettings() {
  const rows = await prisma.setting.findMany();
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    upiId: map.upiId || GYM.upiId,
    hoursEn: map.hoursEn || GYM.defaultHoursEn,
    hoursTe: map.hoursTe || GYM.defaultHoursTe,
    whatsapp: normalizePhone(map.whatsapp || GYM.phone) || GYM.phone,
  };
}
