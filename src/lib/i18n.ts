import type { Lang } from "./gym";

export function tx(lang: Lang, en: string, te: string) {
  return lang === "te" ? te : en;
}

export const nav = {
  en: {
    home: "Home",
    workouts: "Workouts",
    coach: "Coach",
    book: "Book",
    nutrition: "Nutrition",
    me: "Profile",
    kitchen: "Kitchen",
    plans: "Plans",
    equipment: "Equipment",
    about: "About",
    login: "Log in",
    signup: "Start trial",
    pay: "Pay",
    progress: "Progress",
    track: "Log",
    admin: "Admin",
    members: "Members",
    fees: "Fees",
    orders: "Orders",
    settings: "Settings",
    alerts: "Alerts",
    more: "More",
  },
  te: {
    home: "హోమ్",
    workouts: "వ్యాయామం",
    coach: "కోచ్",
    book: "బుక్",
    nutrition: "పోషణ",
    me: "ప్రొఫైల్",
    kitchen: "కిచెన్",
    plans: "ప్లాన్లు",
    equipment: "పరికరాలు",
    about: "మా గురించి",
    login: "లాగిన్",
    signup: "ట్రయల్ మొదలు",
    pay: "చెల్లింపు",
    progress: "పురోగతి",
    track: "నమోదు",
    admin: "అడ్మిన్",
    members: "సభ్యులు",
    fees: "ఫీజులు",
    orders: "ఆర్డర్లు",
    settings: "సెట్టింగ్స్",
    alerts: "అలర్ట్స్",
    more: "మరిన్ని",
  },
} as const;

export type NavKey = keyof typeof nav.en;

export function n(lang: Lang, key: NavKey) {
  return nav[lang][key];
}
