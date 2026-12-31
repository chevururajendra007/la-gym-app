import { prisma } from "./db";
import { MENU } from "./kitchen";

export async function pricedMenu() {
  const overrides = await prisma.menuPrice.findMany();
  if (!overrides.length) return MENU;
  const map = new Map(overrides.map((row) => [row.id, row]));
  return MENU.filter((item) => map.get(item.id)?.active !== false).map((item) => ({
    ...item,
    priceInr: map.get(item.id)?.priceInr ?? item.priceInr,
  }));
}
