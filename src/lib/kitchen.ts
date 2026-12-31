import type { Lang } from "./gym";
import { tx } from "./i18n";

export const KITCHEN = {
  name: "SHARVAI KITCHEN",
  nameTe: "షార్వాయ్ కిచెన్",
  chefEn: "Vijaya",
  chefTe: "విజయ",
  taglineEn: "Tandoori chicken and healthy food",
  taglineTe: "షార్వాయ్ కిచెన్ · తందూరి చికెన్ · హెల్తీ ఫుడ్",
  mottoEn: "No compromise on taste or cleanliness",
  mottoTe: "రుచిలో, శుచిలో రాజీ లేదు",
  areaEn: "NCR Nagar",
  areaTe: "NCR నగర్",
  phones: [
    { tel: "8639201994", display: "86392 01994" },
    { tel: "9791126145", display: "97911 26145" },
  ],
  whatsapp: "918639201994",
};

export type Protein = {
  min: number;
  max: number;
  perEn: string;
  perTe: string;
};

export type MenuItem = {
  id: string;
  group: "breakfast" | "grill" | "bowls" | "salads" | "curry";
  nameEn: string;
  nameTe: string;
  detailEn: string;
  detailTe: string;
  priceInr: number;
  fromPrice?: boolean;
  protein?: Protein;
};

/** Prices and names taken from the Sharvai posters. Nothing extra. */
export const MENU: MenuItem[] = [
  {
    id: "cocoa-oats",
    group: "breakfast",
    nameEn: "Cocoa oats",
    nameTe: "కోకో ఓట్స్",
    detailEn: "Chia, flax and nuts. Without egg. No sugar.",
    detailTe: "చియా, అవిసె, నట్స్. గుడ్డు లేకుండా. చక్కెర లేదు.",
    priceInr: 69,
    protein: { min: 19, max: 29, perEn: "per bowl", perTe: "ఒక్కో బౌల్" },
  },
  {
    id: "cocoa-oats-egg",
    group: "breakfast",
    nameEn: "Cocoa oats with egg",
    nameTe: "కోకో ఓట్స్ గుడ్డుతో",
    detailEn: "Chia, flax and nuts, with egg. No sugar.",
    detailTe: "చియా, అవిసె, నట్స్, గుడ్డుతో. చక్కెర లేదు.",
    priceInr: 79,
    protein: { min: 19, max: 29, perEn: "per bowl", perTe: "ఒక్కో బౌల్" },
  },
  {
    id: "pb-oats",
    group: "breakfast",
    nameEn: "Peanut butter oats",
    nameTe: "పీనట్ బటర్ ఓట్స్",
    detailEn: "High-protein oats. Without egg.",
    detailTe: "ప్రోటీన్ ఎక్కువ. గుడ్డు లేకుండా.",
    priceInr: 69,
  },
  {
    id: "pb-oats-egg",
    group: "breakfast",
    nameEn: "Peanut butter oats with egg",
    nameTe: "పీనట్ బటర్ ఓట్స్ గుడ్డుతో",
    detailEn: "High-protein oats, with egg.",
    detailTe: "ప్రోటీన్ ఎక్కువ, గుడ్డుతో.",
    priceInr: 79,
  },
  {
    id: "fruit-oats",
    group: "breakfast",
    nameEn: "Fruits and dry fruits oats",
    nameTe: "పండ్లు & డ్రై ఫ్రూట్స్ ఓట్స్",
    detailEn: "Naturally sweet. Without egg. No sugar.",
    detailTe: "సహజ తీపి. గుడ్డు లేకుండా. చక్కెర లేదు.",
    priceInr: 69,
    protein: { min: 19, max: 29, perEn: "per bowl", perTe: "ఒక్కో బౌల్" },
  },
  {
    id: "fruit-oats-egg",
    group: "breakfast",
    nameEn: "Fruits and dry fruits oats with egg",
    nameTe: "పండ్లు & డ్రై ఫ్రూట్స్ ఓట్స్ గుడ్డుతో",
    detailEn: "Naturally sweet, with egg.",
    detailTe: "సహజ తీపి, గుడ్డుతో.",
    priceInr: 79,
    protein: { min: 19, max: 29, perEn: "per bowl", perTe: "ఒక్కో బౌల్" },
  },
  {
    id: "oats-upma",
    group: "breakfast",
    nameEn: "Oats veg upma",
    nameTe: "ఓట్స్ వెజ్ ఉప్మా",
    detailEn: "Vegetable oats upma.",
    detailTe: "కూరగాయల ఓట్స్ ఉప్మా.",
    priceInr: 69,
  },
  {
    id: "dosa",
    group: "breakfast",
    nameEn: "High-protein multigrain dosa",
    nameTe: "హై ప్రోటీన్ మల్టీగ్రెయిన్ దోశ",
    detailEn: "Many grains and pulses. One dosa.",
    detailTe: "వివిధ ధాన్యాలు + పప్పులు. ఒక్కటి.",
    priceInr: 39,
  },
  {
    id: "grill-half",
    group: "grill",
    nameEn: "Grill chicken, half",
    nameTe: "గ్రిల్ చికెన్, హాఫ్",
    detailEn: "Oven grill with butter. Not deep fried.",
    detailTe: "వెన్నతో ఓవెన్ గ్రిల్. నూనెలో వేయించము.",
    priceInr: 279,
  },
  {
    id: "grill-full",
    group: "grill",
    nameEn: "Grill chicken, full",
    nameTe: "గ్రిల్ చికెన్, ఫుల్",
    detailEn: "Oven grill with butter. Veg salad free with full.",
    detailTe: "వెన్నతో ఓవెన్ గ్రిల్. ఫుల్‌తో వెజ్ సలాడ్ ఉచితం.",
    priceInr: 489,
  },
  {
    id: "tandoori-half",
    group: "grill",
    nameEn: "Tandoori chicken, half",
    nameTe: "తందూరి చికెన్, హాఫ్",
    detailEn: "Juicy, tender, high protein.",
    detailTe: "జ్యూసీ, టెండర్, హై ప్రోటీన్.",
    priceInr: 279,
    protein: { min: 26, max: 26, perEn: "per 100 g", perTe: "100 గ్రాకు" },
  },
  {
    id: "tandoori-full",
    group: "grill",
    nameEn: "Tandoori chicken, full",
    nameTe: "తందూరి చికెన్, ఫుల్",
    detailEn: "Juicy, tender, high protein.",
    detailTe: "జ్యూసీ, టెండర్, హై ప్రోటీన్.",
    priceInr: 489,
    protein: { min: 26, max: 26, perEn: "per 100 g", perTe: "100 గ్రాకు" },
  },
  {
    id: "mandi",
    group: "grill",
    nameEn: "Chicken mandi",
    nameTe: "చికెన్ మంది",
    detailEn: "Grill chicken with masala rice, cashew and raisins. Price starts here.",
    detailTe: "గ్రిల్ చికెన్ + మసాలా రైస్, జీడిపప్పు, కిస్‌మిస్. ధర ఇక్కడ నుంచి.",
    priceInr: 249,
    fromPrice: true,
  },
  {
    id: "wings",
    group: "grill",
    nameEn: "Chicken wings, 6 pcs",
    nameTe: "చికెన్ వింగ్స్, 6 pcs",
    detailEn: "Six pieces.",
    detailTe: "ఆరు ముక్కలు.",
    priceInr: 169,
  },
  {
    id: "chicken-bowl",
    group: "bowls",
    nameEn: "Chicken millet bowl",
    nameTe: "చికెన్ మిల్లెట్ బౌల్",
    detailEn: "Chicken leg 120 g with millets or salad.",
    detailTe: "చికెన్ లెగ్ 120 గ్రా + మిల్లెట్స్ / సలాడ్.",
    priceInr: 99,
    protein: { min: 33, max: 39, perEn: "per bowl", perTe: "ఒక్కో బౌల్" },
  },
  {
    id: "egg-millet",
    group: "bowls",
    nameEn: "Egg millet bowl",
    nameTe: "ఎగ్ మిల్లెట్ బౌల్",
    detailEn: "Egg with millets.",
    detailTe: "గుడ్డు + మిల్లెట్స్.",
    priceInr: 79,
  },
  {
    id: "fish-bowl",
    group: "bowls",
    nameEn: "Grill fish bowl",
    nameTe: "గ్రిల్ ఫిష్ బౌల్",
    detailEn: "Grill fish with salad. Omega-3.",
    detailTe: "గ్రిల్ ఫిష్ + సలాడ్. ఒమేగా-3.",
    priceInr: 119,
    protein: { min: 26, max: 26, perEn: "per bowl", perTe: "ఒక్కో బౌల్" },
  },
  {
    id: "tandoori-paneer-bowl",
    group: "bowls",
    nameEn: "Tandoori paneer bowl",
    nameTe: "తందూరి పన్నీర్ బౌల్",
    detailEn: "Tandoori paneer bowl.",
    detailTe: "తందూరి పన్నీర్ బౌల్.",
    priceInr: 109,
  },
  {
    id: "chickpea-bowl",
    group: "bowls",
    nameEn: "Chickpea bowl",
    nameTe: "గుగ్గిళ్ల బౌల్",
    detailEn: "Chickpeas (guggillu).",
    detailTe: "గుగ్గిళ్లు (చిక్ పీస్).",
    priceInr: 79,
  },
  {
    id: "paneer-tikka",
    group: "bowls",
    nameEn: "Paneer tikka with salad",
    nameTe: "పన్నీర్ టిక్కా + సలాడ్",
    detailEn: "Paneer tikka and salad.",
    detailTe: "పన్నీర్ టిక్కా + సలాడ్.",
    priceInr: 129,
  },
  {
    id: "palak-paneer",
    group: "bowls",
    nameEn: "Palak paneer with chapati",
    nameTe: "పాలక్ పన్నీర్ + చపాతీ",
    detailEn: "Palak paneer and chapati.",
    detailTe: "పాలక్ పన్నీర్ + చపాతీ.",
    priceInr: 149,
  },
  {
    id: "veg-salad",
    group: "salads",
    nameEn: "Veg salad bowl",
    nameTe: "వెజ్ సలాడ్ బౌల్",
    detailEn: "Vegetable salad. High fibre.",
    detailTe: "కూరగాయల సలాడ్. ఫైబర్ ఎక్కువ.",
    priceInr: 49,
  },
  {
    id: "egg-salad",
    group: "salads",
    nameEn: "Egg salad bowl",
    nameTe: "ఎగ్ సలాడ్ బౌల్",
    detailEn: "Egg salad.",
    detailTe: "గుడ్డు సలాడ్.",
    priceInr: 69,
  },
  {
    id: "chicken-salad",
    group: "salads",
    nameEn: "Grill chicken salad bowl",
    nameTe: "గ్రిల్ చికెన్ సలాడ్ బౌల్",
    detailEn: "Grill chicken salad.",
    detailTe: "గ్రిల్ చికెన్ సలాడ్.",
    priceInr: 99,
  },
  {
    id: "chicken-curry",
    group: "curry",
    nameEn: "Chicken curry",
    nameTe: "చికెన్ కర్రీ",
    detailEn: "Chicken curry.",
    detailTe: "చికెన్ కర్రీ.",
    priceInr: 149,
  },
];

export const MENU_GROUPS: { id: MenuItem["group"]; en: string; te: string }[] = [
  { id: "breakfast", en: "Breakfast", te: "బ్రేక్‌ఫాస్ట్" },
  { id: "grill", en: "Grill and tandoori", te: "గ్రిల్ · తందూరి" },
  { id: "bowls", en: "Meal bowls", te: "మీల్ బౌల్స్" },
  { id: "salads", en: "Salads", te: "సలాడ్స్" },
  { id: "curry", en: "Curry", te: "కర్రీ" },
];

export const WHY_GRILL: { en: string; te: string }[] = [
  {
    en: "Cooked in the oven grill. Not deep fried in oil.",
    te: "ఓవెన్‌లో గ్రిల్. నూనెలో వేయించము.",
  },
  {
    en: "Oil is not reused or boiled again. The grill is finished with butter.",
    te: "నూనెను మళ్ళీ మరిగించము. గ్రిల్‌కు వెన్న వాడతాం.",
  },
  {
    en: "Less added fat than deep-fried food, so fewer calories from oil. The protein stays in the food.",
    te: "డీప్ ఫ్రై కంటే నూనె తక్కువ, కాబట్టి నూనె కేలరీలు తక్కువ. ప్రోటీన్ ఆహారంలోనే ఉంటుంది.",
  },
  {
    en: "Spices are pounded at home. No added colours or chemicals.",
    te: "ఇంట్లో దంచిన మసాలాలు. రంగులు, కెమికల్స్ లేవు.",
  },
  {
    en: "No plastic covers and no newspaper wraps. Food-grade boxes, paper bowls and wooden spoons only.",
    te: "ప్లాస్టిక్ కవర్ లేదు, న్యూస్‌పేపర్ లేదు. ఫుడ్-గ్రేడ్ బాక్సులు, పేపర్ బౌల్స్, చెక్క స్పూన్లు మాత్రమే.",
  },
  {
    en: "Veg and non-veg are kept separate.",
    te: "వెజ్, నాన్‌వెజ్ వేరుగా.",
  },
  {
    en: "Cooked fresh after the order comes in.",
    te: "ఆర్డర్ వచ్చాకే ఫ్రెష్‌గా.",
  },
];

const PROTEIN_PER_KG: Record<string, number> = {
  FAT_LOSS: 1.8,
  MUSCLE: 2,
  STRENGTH: 1.8,
  HEALTH: 1.2,
};

export function proteinTarget(goal: string, weightKg: number | null) {
  if (!weightKg || weightKg < 35 || weightKg > 220) return null;
  const perKg = PROTEIN_PER_KG[goal] ?? 1.2;
  return { grams: Math.round(weightKg * perKg), perKg };
}

export function proteinLine(lang: Lang, item: MenuItem, target: number | null) {
  if (!item.protein) return "";
  const range =
    item.protein.min === item.protein.max
      ? `${item.protein.min} g`
      : `${item.protein.min}–${item.protein.max} g`;
  const basis = tx(lang, item.protein.perEn, item.protein.perTe);
  if (!target) {
    return tx(
      lang,
      `About ${range} ${basis}. Add your weight in profile for a daily guide.`,
      `సుమారు ${range} ${basis}. రోజువారీ లెక్కకు ప్రొఫైల్‌లో బరువు పెట్టండి.`,
    );
  }
  return tx(
    lang,
    `Your guide today is about ${target} g. This lists ${range} ${basis}.`,
    `ఈ రోజు మీ లక్ష్యం సుమారు ${target} గ్రా. ఇందులో ${range} ${basis}.`,
  );
}

export function findMenuItem(id: string) {
  return MENU.find((item) => item.id === id) ?? null;
}

export function quoteLines(
  lines: { id: string; qty: number }[],
  opts: { firstOrder: boolean; prebook: boolean },
  menu: MenuItem[] = MENU,
) {
  const items = lines
    .map((line) => {
      const item = menu.find((row) => row.id === line.id) ?? null;
      if (!item) return null;
      const qty = Math.max(1, Math.min(20, Math.floor(Number(line.qty) || 1)));
      return { item, qty, lineInr: item.priceInr * qty };
    })
    .filter((row): row is { item: MenuItem; qty: number; lineInr: number } => Boolean(row));
  const subtotal = items.reduce((sum, row) => sum + row.lineInr, 0);
  let discount = 0;
  if (opts.prebook && subtotal > 0) discount += Math.round(subtotal * 0.1);
  if (opts.firstOrder && subtotal > 0) discount += 50;
  discount = Math.min(discount, subtotal);
  return { items, subtotal, discount, total: subtotal - discount };
}

export function orderMessage(input: {
  name: string;
  phone: string;
  address: string;
  fulfillment: "DELIVERY" | "TAKEAWAY";
  forDate: string;
  items: { item: MenuItem; qty: number; lineInr: number }[];
  subtotal: number;
  discount: number;
  total: number;
  wantSample: boolean;
  prebook: boolean;
  firstOrder: boolean;
  note: string;
}) {
  const lines = input.items
    .map((row) => `• ${row.qty} × ${row.item.nameEn} / ${row.item.nameTe} — ₹${row.lineInr}`)
    .join("\n");
  const mode = input.fulfillment === "DELIVERY" ? "Delivery / డోర్ డెలివరీ" : "Takeaway / టేక్‌అవే";
  return [
    "SHARVAI KITCHEN order",
    `Name: ${input.name}`,
    `Phone: ${input.phone}`,
    mode,
    `When: ${input.forDate}`,
    input.address ? `Address: ${input.address}` : "",
    lines,
    `Subtotal: ₹${input.subtotal}`,
    input.discount ? `Discount: ₹${input.discount}${input.prebook ? " (10% pre-book)" : ""}${input.firstOrder ? " (₹50 first order)" : ""}` : "",
    `Total: ₹${input.total}`,
    "Pay by cash or PhonePe when it arrives / డబ్బులు చేతికి అందాకే · Cash / PhonePe",
    input.wantSample ? "Free sample: yes / ఫ్రీ శాంపిల్ కావాలి" : "",
    input.note ? `Note: ${input.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
