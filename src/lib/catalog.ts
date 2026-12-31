export type Video = { url: string; title: string; channel: string };

export const VIDEOS = {
  squat: {
    url: "https://www.youtube.com/watch?v=nEQQle9-0NA",
    title: "How to Squat Properly (MAJOR FORM FIX!)",
    channel: "ATHLEAN-X",
  },
  bench: {
    url: "https://www.youtube.com/watch?v=vthMCtgVtFw",
    title: "The Official Bench Press Check List (AVOID MISTAKES!)",
    channel: "ATHLEAN-X",
  },
  lat: {
    url: "https://www.youtube.com/watch?v=CAwf7n6Luuc",
    title: "How To: Lat Pulldown | 3 GOLDEN RULES",
    channel: "ScottHermanFitness",
  },
  row: {
    url: "https://www.youtube.com/watch?v=GZbfZ033f74",
    title: "How To: Seated Low Row (LF Cable)",
    channel: "ScottHermanFitness",
  },
  legExt: {
    url: "https://www.youtube.com/watch?v=YyvSfVjQeL0",
    title: "How To: Leg Extension (Cybex)",
    channel: "ScottHermanFitness",
  },
  legCurl: {
    url: "https://www.youtube.com/watch?v=1Tq3QdYUuHs",
    title: "How To: Prone Leg Curl (Cybex)",
    channel: "ScottHermanFitness",
  },
  dbCurl: {
    url: "https://www.youtube.com/watch?v=sAq_ocpRh_I",
    title: "How To: Alternating Dumbbell Curl",
    channel: "ScottHermanFitness",
  },
  legPress: {
    url: "https://www.youtube.com/watch?v=IZxyjW7MPJQ",
    title: "How To: Seated Leg Press (Cybex)",
    channel: "ScottHermanFitness",
  },
  tbar: {
    url: "https://www.youtube.com/watch?v=j3Igk5nyZE4",
    title: "How To: T-Bar Row",
    channel: "ScottHermanFitness",
  },
  calf: {
    url: "https://www.youtube.com/watch?v=DmzUFiKORGo",
    title: "HOW TO BUILD BIGGER CALVES! (Stubborn Calves Quick Fix!)",
    channel: "ScottHermanFitness",
  },
  armMachine: {
    url: "https://www.youtube.com/watch?v=M_uPvGrMx_o",
    title: "How To: Arm Curl (Cybex)",
    channel: "ScottHermanFitness",
  },
  preacher: {
    url: "https://www.youtube.com/watch?v=7ixqAPO6JvU",
    title: "FIX Your Preacher Curls (DO THIS!)",
    channel: "Andrew Kwong (DeltaBolic)",
  },
  barbellCurl: {
    url: "https://www.youtube.com/watch?v=QZEqB6wUPxQ",
    title: "How To: Barbell Bicep Curl | 3 GOLDEN RULES",
    channel: "ScottHermanFitness",
  },
  cableFly: {
    url: "https://www.youtube.com/watch?v=Iwe6AmxVf7o",
    title: "How To: High Cable Chest Fly",
    channel: "ScottHermanFitness",
  },
  pecDeck: {
    url: "https://www.youtube.com/watch?v=fgXSA2-o0NM",
    title: "How to: Properly Use The Peck Deck Chest Fly Machine With Good Form",
    channel: "Gerardi Performance",
  },
  rearDelt: {
    url: "https://www.youtube.com/watch?v=O2J8Qs7Wl3U",
    title: "How to do Reverse Flys for Rear Delts on Pec Deck Fly",
    channel: "TylerPath",
  },
  hyper: {
    url: "https://www.youtube.com/watch?v=8rXdAAwm8Rs",
    title: "Hyperextension (KNOW THE DIFFERENCE!)",
    channel: "Andrew Kwong (DeltaBolic)",
  },
  backExt: {
    url: "https://www.youtube.com/watch?v=EBui4Bt5N7o",
    title: "STOP Doing Back Extensions Like This!",
    channel: "Squat University",
  },
  crunch: {
    url: "https://www.youtube.com/watch?v=kbGbK7kcXzY",
    title: "How to Use the Abdominal Machine: A Step-by-Step Guide for Beginners",
    channel: "Lifting With Jonathan",
  },
  decline: {
    url: "https://www.youtube.com/watch?v=N7hf1_vcX5w",
    title: "How To Do Decline Sit Ups",
    channel: "PureGym",
  },
  treadmill: {
    url: "https://www.youtube.com/watch?v=kr9fHMbztn0",
    title: "Treadmill Basics for Beginners | How to Use a Treadmill Safely",
    channel: "Emily Elle",
  },
} satisfies Record<string, Video>;

export type VideoKey = keyof typeof VIDEOS;

export function youtubeId(url: string) {
  const match = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] ?? "";
}

export function embedUrl(url: string) {
  const id = youtubeId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : "";
}

export type EquipmentSeed = {
  slug: string;
  nameEn: string;
  nameTe: string;
  musclesEn: string;
  musclesTe: string;
  cuesEn: string;
  cuesTe: string;
  photo: string;
  video: VideoKey;
  category: string;
  sort: number;
};

export const EQUIPMENT: EquipmentSeed[] = [
  {
    slug: "dumbbells",
    nameEn: "Fitness Bull rubber dumbbells",
    nameTe: "ఫిట్‌నెస్ బుల్ రబ్బర్ డంబెల్స్",
    musclesEn: "Arms, shoulders, chest and back — the lift decides",
    musclesTe: "చేతులు, భుజాలు, ఛాతీ, వీపు — వ్యాయామం బట్టి",
    cuesEn: "Pick a weight you can lift with a straight back. Keep the wrist firm. Lower slowly. New here? Start lighter.",
    cuesTe: "వీపు నేరుగా ఉంచి ఎత్తగల బరువు తీసుకోండి. మణికట్టు గట్టిగా. నెమ్మదిగా దించండి. కొత్తవారైతే తేలికతో మొదలుపెట్టండి.",
    photo: "/equipment/dumbbells.jpg",
    video: "dbCurl",
    category: "Free weights",
    sort: 1,
  },
  {
    slug: "treadmill",
    nameEn: "Spirit treadmill",
    nameTe: "స్పిరిట్ ట్రెడ్‌మిల్",
    musclesEn: "Heart, lungs and legs",
    musclesTe: "గుండె, ఊపిరి, కాళ్లు",
    cuesEn: "Start with a walk. Hold the rails only while you step on. Stand tall. Stop the belt before you step off.",
    cuesTe: "నడకతో మొదలుపెట్టండి. ఎక్కేటప్పుడు మాత్రమే రైళ్లు పట్టుకోండి. నిటారుగా నిలబడండి. దిగే ముందు బెల్ట్ ఆపండి.",
    photo: "/equipment/treadmill.jpg",
    video: "treadmill",
    category: "Cardio",
    sort: 2,
  },
  {
    slug: "cable-crossover",
    nameEn: "MAXPRO cable crossover",
    nameTe: "మాక్స్‌ప్రో కేబుల్ క్రాస్‌ఓవర్",
    musclesEn: "Chest, shoulders, back and arms",
    musclesTe: "ఛాతీ, భుజాలు, వీపు, చేతులు",
    cuesEn: "For flyes, set the pulleys around chest height. Soft bend in the elbows. Squeeze the chest. Do not bang the handles.",
    cuesTe: "ఫ్లైకి పుల్లీలను ఛాతీ ఎత్తులో పెట్టండి. మోచేతుల్లో కొంచెం వంపు. ఛాతీని బిగించండి. హ్యాండిల్స్ కొట్టకండి.",
    photo: "/equipment/cable-crossover.jpg",
    video: "cableFly",
    category: "Cable",
    sort: 3,
  },
  {
    slug: "lat-pulldown-row",
    nameEn: "Lat pulldown and seated row",
    nameTe: "ల్యాట్ పుల్‌డౌన్ & సీటెడ్ రో",
    musclesEn: "Back and biceps",
    musclesTe: "వీపు, బైసెప్స్",
    cuesEn: "Pulldown: chest up, bar to the upper chest, no swing. Row: sit tall, pull to the belly, squeeze the shoulder blades.",
    cuesTe: "పుల్‌డౌన్: ఛాతీ పైకి, బార్ ఛాతీ పై భాగానికి, ఊగకండి. రో: నిటారుగా కూర్చోండి, పొట్ట వైపు లాగి భుజపు బ్లేడ్లను కలపండి.",
    photo: "/equipment/lat-pulldown-row.jpg",
    video: "lat",
    category: "Machine",
    sort: 4,
  },
  {
    slug: "cable-attachments",
    nameEn: "Lat bar and cable handles",
    nameTe: "ల్యాట్ బార్ & కేబుల్ హ్యాండిల్స్",
    musclesEn: "Back, biceps and shoulders",
    musclesTe: "వీపు, బైసెప్స్, భుజాలు",
    cuesEn: "Clip the bar on fully before you pull. Wide grip for the lats, closer grip for the arms. Keep the grips dry.",
    cuesTe: "లాగే ముందు బార్ బాగా తగిలిందా చూడండి. వెడల్పు పట్టు ల్యాట్స్ కోసం, దగ్గర పట్టు చేతుల కోసం.",
    photo: "/equipment/cable-attachments.jpg",
    video: "lat",
    category: "Cable",
    sort: 5,
  },
  {
    slug: "biceps-curl",
    nameEn: "Biceps curl machine",
    nameTe: "బైసెప్స్ కర్ల్ మెషిన్",
    musclesEn: "Biceps",
    musclesTe: "బైసెప్స్",
    cuesEn: "Set the seat so the upper arms rest on the pad. Curl without lifting the elbows. Lower slowly.",
    cuesTe: "పై చేయి ప్యాడ్ మీద పడేలా సీటు సర్దండి. మోచేతులు ఎత్తకుండా కర్ల్ చేయండి. నెమ్మదిగా దించండి.",
    photo: "/equipment/biceps-curl.jpg",
    video: "armMachine",
    category: "Machine",
    sort: 6,
  },
  {
    slug: "pec-fly",
    nameEn: "Rear delt and pec fly",
    nameTe: "రియర్ డెల్ట్ & పెక్ ఫ్లై",
    musclesEn: "Chest on the pec fly, rear shoulders on the rear delt",
    musclesTe: "పెక్ ఫ్లైకి ఛాతీ, రియర్ డెల్ట్‌కి వెనుక భుజాలు",
    cuesEn: "Pec fly: soft elbows, bring the hands together. Rear delt: face the pads, lead with the elbows, do not shrug.",
    cuesTe: "పెక్ ఫ్లై: మోచేతులు మెత్తగా, చేతులు కలపండి. రియర్ డెల్ట్: ప్యాడ్ వైపు ముఖం, మోచేతులతో నడిపించండి, భుజాలు ఎత్తకండి.",
    photo: "/equipment/pec-fly.jpg",
    video: "pecDeck",
    category: "Machine",
    sort: 7,
  },
  {
    slug: "leg-extension-curl",
    nameEn: "Leg extension and leg curl",
    nameTe: "లెగ్ ఎక్స్‌టెన్షన్ & లెగ్ కర్ల్",
    musclesEn: "Quadriceps on the extension, hamstrings on the curl",
    musclesTe: "ఎక్స్‌టెన్షన్‌కి ముందరి తొడ, కర్ల్‌కి వెనుక తొడ",
    cuesEn: "Line the knee with the pivot. Extension: straighten without slamming the joint. Curl: heels toward you, hips stay down.",
    cuesTe: "మోకాలు యంత్రపు అక్షంతో సరిపోయేలా కూర్చోండి. ఎక్స్‌టెన్షన్: కీలును కొట్టకుండా చాచండి. కర్ల్: మడమలను మీ వైపు లాగండి, పండ్లు కిందే.",
    photo: "/equipment/leg-extension-curl.jpg",
    video: "legExt",
    category: "Machine",
    sort: 8,
  },
  {
    slug: "leg-press",
    nameEn: "45° leg press",
    nameTe: "45° లెగ్ ప్రెస్",
    musclesEn: "Quads, glutes and hamstrings",
    musclesTe: "ముందరి తొడ, పిరుదులు, వెనుక తొడ",
    cuesEn: "Feet about shoulder-width. Lower until the thighs come near you. Knees track over the toes. Do not drop the sled.",
    cuesTe: "పాదాలు భుజాల వెడల్పులో. తొడలు దగ్గర అయ్యే వరకు దించండి. మోకాళ్లు కాలి వేళ్ల వైపే. స్లెడ్‌ను వదలకండి.",
    photo: "/equipment/leg-press.jpg",
    video: "legPress",
    category: "Machine",
    sort: 9,
  },
  {
    slug: "hyperextension",
    nameEn: "45° hyperextension",
    nameTe: "45° హైపర్‌ఎక్స్‌టెన్షన్",
    musclesEn: "Lower back, glutes and hamstrings",
    musclesTe: "నడుము, పిరుదులు, వెనుక తొడ",
    cuesEn: "Pads at the hips. Fold at the hips, not the neck. Rise until the body is a straight line. Back pain? Skip this and see a doctor.",
    cuesTe: "పండ్లు ప్యాడ్ మీద. మెడ వద్ద కాక తుంటి వద్ద మడవండి. శరీరం సరళ రేఖ అయ్యే వరకు లేవండి. నడుము నొప్పి ఉంటే వదిలేసి డాక్టర్‌ను కలవండి.",
    photo: "/equipment/hyperextension.jpg",
    video: "hyper",
    category: "Bench",
    sort: 10,
  },
  {
    slug: "back-extension",
    nameEn: "Back extension bench",
    nameTe: "బ్యాక్ ఎక్స్‌టెన్షన్ బెంచ్",
    musclesEn: "Lower back and glutes",
    musclesTe: "నడుము, పిరుదులు",
    cuesEn: "Thighs on the pads, ankles secured. Lift the chest by squeezing the glutes. A small range is enough. No jerking.",
    cuesTe: "తొడలు ప్యాడ్ల మీద, చీలమండలు బిగించి. పిరుదులు బిగించి ఛాతీ ఎత్తండి. చిన్న కదలిక చాలు. ఊగకండి.",
    photo: "/equipment/back-extension.jpg",
    video: "backExt",
    category: "Bench",
    sort: 11,
  },
  {
    slug: "preacher-curl",
    nameEn: "Preacher curl bench",
    nameTe: "ప్రీచర్ కర్ల్ బెంచ్",
    musclesEn: "Biceps",
    musclesTe: "బైసెప్స్",
    cuesEn: "Armpits sit on the top of the pad. Curl without swinging the shoulders. Lower until the arms are almost straight, not forced.",
    cuesTe: "చంకలు ప్యాడ్ పైన. భుజాలు ఊపకుండా కర్ల్ చేయండి. చేతులు దాదాపు సరళం అయ్యే వరకు దించండి, బలవంతం చేయకండి.",
    photo: "/equipment/preacher-curl.jpg",
    video: "preacher",
    category: "Bench",
    sort: 12,
  },
  {
    slug: "ab-crunch",
    nameEn: "Ab crunch machine",
    nameTe: "యాబ్ క్రంచ్ మెషిన్",
    musclesEn: "Abdominals",
    musclesTe: "కడుపు కండరాలు",
    cuesEn: "The pad sits on the upper chest. Curl the ribs toward the hips. Do not pull with the arms or the neck.",
    cuesTe: "ప్యాడ్ ఛాతీ పై భాగంపై. పక్కటెముకలు తుంటి వైపు మడవాలి. చేతులతో గానీ మెడతో గానీ లాగకండి.",
    photo: "/equipment/ab-crunch.jpg",
    video: "crunch",
    category: "Machine",
    sort: 13,
  },
  {
    slug: "seated-calf",
    nameEn: "Seated calf machine",
    nameTe: "సీటెడ్ కాల్ఫ్ మెషిన్",
    musclesEn: "Calves",
    musclesTe: "పిక్కలు",
    cuesEn: "Balls of the feet on the platform. Drop the heels, then rise as high as you can. Pause at the top. Add plates only after the movement is smooth.",
    cuesTe: "కాలి వేళ్లు ప్లాట్‌ఫామ్ మీద. మడమలు దించి పైకి ఎత్తండి. పైన కాసేపు ఆపండి. కదలిక సాఫీగా వచ్చాకే ప్లేట్లు పెట్టండి.",
    photo: "/equipment/seated-calf.jpg",
    video: "calf",
    category: "Machine",
    sort: 14,
  },
  {
    slug: "tbar-row",
    nameEn: "T-bar landmine row",
    nameTe: "టి-బార్ ల్యాండ్‌మైన్ రో",
    musclesEn: "Back, biceps and rear shoulders",
    musclesTe: "వీపు, బైసెప్స్, వెనుక భుజాలు",
    cuesEn: "Hinge at the hips, back flat. Pull the handle to the lower chest. Do not round the spine. New here? Start with an empty sleeve.",
    cuesTe: "తుంటి వద్ద వంగి, వీపు చదునుగా. హ్యాండిల్‌ను ఛాతీ కిందికి లాగండి. వెన్నెముకను గుండ్రంగా చేయకండి. కొత్తవారైతే ఖాళీ బార్‌తో మొదలుపెట్టండి.",
    photo: "/equipment/tbar-row.jpg",
    video: "tbar",
    category: "Free weights",
    sort: 15,
  },
  {
    slug: "decline-ab",
    nameEn: "Decline ab bench",
    nameTe: "డిక్లైన్ యాబ్ బెంచ్",
    musclesEn: "Abdominals",
    musclesTe: "కడుపు కండరాలు",
    cuesEn: "Lock the ankles under the purple rollers. Lower with control and curl back up. Do not yank the neck.",
    cuesTe: "చీలమండలు ఊదా రోలర్ల కింద బిగించండి. నియంత్రణతో దించి మళ్లీ పైకి రండి. మెడను లాగకండి.",
    photo: "/equipment/decline-ab.jpg",
    video: "decline",
    category: "Bench",
    sort: 16,
  },
  {
    slug: "squat-rack",
    nameEn: "Squat rack and barbell",
    nameTe: "స్క్వాట్ ర్యాక్ & బార్‌బెల్",
    musclesEn: "Legs, glutes, chest, shoulders and back",
    musclesTe: "కాళ్లు, పిరుదులు, ఛాతీ, భుజాలు, వీపు",
    cuesEn: "This is the rack in front of the decline bench, with the green bumper plates. Set the bar at chest height for squats and lower for bench. Use the stops or a spotter when it is heavy.",
    cuesTe: "డిక్లైన్ బెంచ్ ముందు ఉన్న ర్యాక్ ఇది, ఆకుపచ్చ బంపర్ ప్లేట్లతో. స్క్వాట్‌కు బార్ ఛాతీ ఎత్తులో, బెంచ్‌కు కింద. బరువు ఎక్కువైతే స్టాప్స్ లేదా స్పాటర్ వాడండి.",
    photo: "/equipment/decline-ab.jpg",
    video: "squat",
    category: "Free weights",
    sort: 17,
  },
  {
    slug: "cambered-bar",
    nameEn: "Cambered bar and pad",
    nameTe: "కాంబర్డ్ బార్ & ప్యాడ్",
    musclesEn: "Biceps and forearms. Also used for rows",
    musclesTe: "బైసెప్స్, ముంజేతులు. రో కోసం కూడా",
    cuesEn: "Use it on the preacher bench or standing. The bend is easier on the wrists. The pads keep the bar off the body on rows.",
    cuesTe: "ప్రీచర్ బెంచ్ మీద లేదా నిలబడి వాడండి. వంపు వల్ల మణికట్టు సులభం. రో చేసేటప్పుడు ప్యాడ్ బార్‌ను శరీరానికి దూరంగా ఉంచుతుంది.",
    photo: "/equipment/cambered-bar.jpg",
    video: "barbellCurl",
    category: "Free weights",
    sort: 18,
  },
];

export type BuiltExercise = {
  slug: string;
  nameEn: string;
  nameTe: string;
  sets: number;
  reps: string;
  restSec: number;
  video?: VideoKey;
};

export type BuiltDay = { nameEn: string; nameTe: string; exercises: BuiltExercise[] };

export type BuiltPlan = {
  level: string;
  goal: string | null;
  nameEn: string;
  nameTe: string;
  summaryEn: string;
  summaryTe: string;
  days: BuiltDay[];
};

function ex(
  slug: string,
  nameEn: string,
  nameTe: string,
  sets: number,
  reps: string,
  video?: VideoKey,
  restSec = 60,
): BuiltExercise {
  return { slug, nameEn, nameTe, sets, reps, restSec, video };
}

function beginner(): BuiltDay[] {
  return [
    {
      nameEn: "Day 1 · Full body",
      nameTe: "రోజు 1 · ఫుల్ బాడీ",
      exercises: [
        ex("leg-press", "Leg press", "లెగ్ ప్రెస్", 3, "10"),
        ex("leg-extension-curl", "Leg extension", "లెగ్ ఎక్స్‌టెన్షన్", 2, "12", "legExt"),
        ex("pec-fly", "Pec fly", "పెక్ ఫ్లై", 3, "12", "pecDeck"),
        ex("lat-pulldown-row", "Lat pulldown", "ల్యాట్ పుల్‌డౌన్", 3, "10", "lat"),
        ex("ab-crunch", "Ab crunch", "యాబ్ క్రంచ్", 2, "12"),
        ex("treadmill", "Easy walk", "సులభ నడక", 1, "10 min", "treadmill", 0),
      ],
    },
    {
      nameEn: "Day 2 · Full body",
      nameTe: "రోజు 2 · ఫుల్ బాడీ",
      exercises: [
        ex("leg-extension-curl", "Leg curl", "లెగ్ కర్ల్", 3, "12", "legCurl"),
        ex("lat-pulldown-row", "Seated row", "సీటెడ్ రో", 3, "10", "row"),
        ex("biceps-curl", "Biceps curl machine", "బైసెప్స్ కర్ల్ మెషిన్", 2, "12"),
        ex("pec-fly", "Rear delt fly", "రియర్ డెల్ట్ ఫ్లై", 2, "12", "rearDelt"),
        ex("seated-calf", "Seated calf raise", "సీటెడ్ కాల్ఫ్", 3, "12"),
        ex("treadmill", "Easy walk", "సులభ నడక", 1, "8 min", "treadmill", 0),
      ],
    },
    {
      nameEn: "Day 3 · Full body",
      nameTe: "రోజు 3 · ఫుల్ బాడీ",
      exercises: [
        ex("squat-rack", "Squat", "స్క్వాట్", 3, "8", "squat"),
        ex("dumbbells", "Dumbbell curl", "డంబెల్ కర్ల్", 2, "12", "dbCurl"),
        ex("tbar-row", "T-bar row", "టి-బార్ రో", 3, "8"),
        ex("hyperextension", "Hyperextension", "హైపర్‌ఎక్స్‌టెన్షన్", 2, "10"),
        ex("decline-ab", "Decline sit-up", "డిక్లైన్ సిట్-అప్", 2, "10"),
        ex("treadmill", "Easy walk", "సులభ నడక", 1, "10 min", "treadmill", 0),
      ],
    },
  ];
}

function intermediate(): BuiltDay[] {
  return [
    {
      nameEn: "Day 1 · Lower",
      nameTe: "రోజు 1 · దిగువ శరీరం",
      exercises: [
        ex("squat-rack", "Squat", "స్క్వాట్", 4, "6-8", "squat", 90),
        ex("leg-press", "Leg press", "లెగ్ ప్రెస్", 3, "10", undefined, 75),
        ex("leg-extension-curl", "Leg curl", "లెగ్ కర్ల్", 3, "10", "legCurl"),
        ex("seated-calf", "Seated calf raise", "సీటెడ్ కాల్ఫ్", 3, "12"),
        ex("hyperextension", "Hyperextension", "హైపర్‌ఎక్స్‌టెన్షన్", 3, "10"),
      ],
    },
    {
      nameEn: "Day 2 · Upper",
      nameTe: "రోజు 2 · పై శరీరం",
      exercises: [
        ex("squat-rack", "Bench press", "బెంచ్ ప్రెస్", 4, "6-8", "bench", 90),
        ex("pec-fly", "Pec fly", "పెక్ ఫ్లై", 3, "12", "pecDeck"),
        ex("lat-pulldown-row", "Lat pulldown", "ల్యాట్ పుల్‌డౌన్", 4, "8", "lat"),
        ex("lat-pulldown-row", "Seated row", "సీటెడ్ రో", 3, "10", "row"),
        ex("biceps-curl", "Biceps curl machine", "బైసెప్స్ కర్ల్ మెషిన్", 3, "10"),
      ],
    },
    {
      nameEn: "Day 3 · Lower",
      nameTe: "రోజు 3 · దిగువ శరీరం",
      exercises: [
        ex("leg-press", "Leg press", "లెగ్ ప్రెస్", 4, "10", undefined, 75),
        ex("leg-extension-curl", "Leg extension", "లెగ్ ఎక్స్‌టెన్షన్", 3, "12", "legExt"),
        ex("leg-extension-curl", "Leg curl", "లెగ్ కర్ల్", 3, "12", "legCurl"),
        ex("back-extension", "Back extension", "బ్యాక్ ఎక్స్‌టెన్షన్", 3, "10"),
        ex("treadmill", "Brisk walk", "వేగ నడక", 1, "12 min", "treadmill", 0),
      ],
    },
    {
      nameEn: "Day 4 · Upper",
      nameTe: "రోజు 4 · పై శరీరం",
      exercises: [
        ex("tbar-row", "T-bar row", "టి-బార్ రో", 4, "8", undefined, 75),
        ex("pec-fly", "Rear delt fly", "రియర్ డెల్ట్ ఫ్లై", 3, "12", "rearDelt"),
        ex("cable-crossover", "Cable fly", "కేబుల్ ఫ్లై", 3, "12"),
        ex("preacher-curl", "Preacher curl", "ప్రీచర్ కర్ల్", 3, "10"),
        ex("ab-crunch", "Ab crunch", "యాబ్ క్రంచ్", 3, "12"),
      ],
    },
  ];
}

function advanced(): BuiltDay[] {
  return [
    {
      nameEn: "Day 1 · Push",
      nameTe: "రోజు 1 · పుష్",
      exercises: [
        ex("squat-rack", "Bench press", "బెంచ్ ప్రెస్", 5, "5", "bench", 120),
        ex("pec-fly", "Pec fly", "పెక్ ఫ్లై", 4, "10", "pecDeck"),
        ex("cable-crossover", "Cable fly", "కేబుల్ ఫ్లై", 4, "12"),
        ex("seated-calf", "Seated calf raise", "సీటెడ్ కాల్ఫ్", 4, "10"),
        ex("ab-crunch", "Ab crunch", "యాబ్ క్రంచ్", 3, "12"),
      ],
    },
    {
      nameEn: "Day 2 · Pull",
      nameTe: "రోజు 2 · పుల్",
      exercises: [
        ex("lat-pulldown-row", "Lat pulldown", "ల్యాట్ పుల్‌డౌన్", 4, "8", "lat", 75),
        ex("lat-pulldown-row", "Seated row", "సీటెడ్ రో", 4, "8", "row"),
        ex("tbar-row", "T-bar row", "టి-బార్ రో", 4, "8", undefined, 75),
        ex("pec-fly", "Rear delt fly", "రియర్ డెల్ట్ ఫ్లై", 4, "12", "rearDelt"),
        ex("biceps-curl", "Biceps curl machine", "బైసెప్స్ కర్ల్ మెషిన్", 4, "10"),
        ex("preacher-curl", "Preacher curl", "ప్రీచర్ కర్ల్", 3, "10"),
      ],
    },
    {
      nameEn: "Day 3 · Legs",
      nameTe: "రోజు 3 · కాళ్లు",
      exercises: [
        ex("squat-rack", "Squat", "స్క్వాట్", 5, "5", "squat", 120),
        ex("leg-press", "Leg press", "లెగ్ ప్రెస్", 4, "8", undefined, 90),
        ex("leg-extension-curl", "Leg extension", "లెగ్ ఎక్స్‌టెన్షన్", 3, "12", "legExt"),
        ex("leg-extension-curl", "Leg curl", "లెగ్ కర్ల్", 4, "10", "legCurl"),
        ex("seated-calf", "Seated calf raise", "సీటెడ్ కాల్ఫ్", 4, "12"),
      ],
    },
    {
      nameEn: "Day 4 · Posterior",
      nameTe: "రోజు 4 · వెనుక భాగం",
      exercises: [
        ex("hyperextension", "Hyperextension", "హైపర్‌ఎక్స్‌టెన్షన్", 4, "10"),
        ex("back-extension", "Back extension", "బ్యాక్ ఎక్స్‌టెన్షన్", 3, "12"),
        ex("tbar-row", "T-bar row", "టి-బార్ రో", 3, "8"),
        ex("dumbbells", "Dumbbell curl", "డంబెల్ కర్ల్", 3, "10", "dbCurl"),
        ex("decline-ab", "Decline sit-up", "డిక్లైన్ సిట్-అప్", 3, "12"),
      ],
    },
    {
      nameEn: "Day 5 · Conditioning",
      nameTe: "రోజు 5 · కండిషనింగ్",
      exercises: [
        ex("treadmill", "Incline walk", "ఎత్తు నడక", 1, "20 min", "treadmill", 0),
        ex("leg-press", "Light leg press", "తేలిక లెగ్ ప్రెస్", 2, "15"),
        ex("ab-crunch", "Ab crunch", "యాబ్ క్రంచ్", 3, "15"),
        ex("decline-ab", "Decline sit-up", "డిక్లైన్ సిట్-అప్", 3, "12"),
      ],
    },
  ];
}

const TEMPLATES: Record<string, { nameEn: string; nameTe: string; summaryEn: string; summaryTe: string; days: () => BuiltDay[] }> = {
  BEGINNER: {
    nameEn: "Beginner · 3 days",
    nameTe: "కొత్తవారు · 3 రోజులు",
    summaryEn: "Three full-body days on the machines in this gym. Leave a rest day between them.",
    summaryTe: "ఈ జిమ్ మెషిన్ల మీద వారానికి మూడు ఫుల్ బాడీ రోజులు. మధ్యలో విశ్రాంతి తీసుకోండి.",
    days: beginner,
  },
  INTERMEDIATE: {
    nameEn: "Intermediate · 4 days",
    nameTe: "మధ్యస్థం · 4 రోజులు",
    summaryEn: "Upper and lower split using the rack, the leg press and the cable machines.",
    summaryTe: "ర్యాక్, లెగ్ ప్రెస్, కేబుల్ మెషిన్లతో పై-కింద విభజన.",
    days: intermediate,
  },
  ADVANCED: {
    nameEn: "Advanced · 5 days",
    nameTe: "అధునాతనం · 5 రోజులు",
    summaryEn: "Push, pull, legs, posterior chain and a conditioning day. All on La Gym equipment.",
    summaryTe: "పుష్, పుల్, కాళ్లు, వెనుక భాగం, కండిషనింగ్. అన్నీ లా జిమ్ పరికరాల మీదే.",
    days: advanced,
  },
};

export function buildTemplate(level: string): BuiltPlan {
  const key = TEMPLATES[level] ? level : "BEGINNER";
  const template = TEMPLATES[key];
  return {
    level: key,
    goal: null,
    nameEn: template.nameEn,
    nameTe: template.nameTe,
    summaryEn: template.summaryEn,
    summaryTe: template.summaryTe,
    days: template.days(),
  };
}

function injuryFlags(text: string) {
  return {
    knee: /knee|మోకాల/i.test(text),
    back: /back|spine|lumbar|నడుము|వీపు/i.test(text),
    shoulder: /shoulder|భుజ/i.test(text),
  };
}

export function buildPersonal(input: {
  goal: string;
  level: string;
  injuries: string;
  heightCm: number | null;
  weightKg: number | null;
  name?: string;
}): BuiltPlan {
  const level = TEMPLATES[input.level] ? input.level : "BEGINNER";
  const flags = injuryFlags(input.injuries || "");
  const goal = ["FAT_LOSS", "MUSCLE", "STRENGTH", "HEALTH"].includes(input.goal) ? input.goal : "HEALTH";
  let days = buildTemplate(level).days.map((day) => ({
    ...day,
    exercises: day.exercises.flatMap((exercise) => {
      if (flags.knee && /extension/i.test(exercise.nameEn)) return [];
      if (flags.back && /hyperextension|back extension|t-bar/i.test(exercise.nameEn)) return [];
      if (flags.shoulder && /pec fly/i.test(exercise.nameEn)) return [];
      let next = exercise;
      if (flags.shoulder && /bench/i.test(exercise.nameEn)) {
        next = {
          ...exercise,
          nameEn: "Bench press, stop if the shoulder pinches",
          nameTe: "బెంచ్ ప్రెస్, భుజం నొప్పిస్తే ఆపండి",
          reps: "8-10",
        };
      }
      if (!next.reps.includes("min")) {
        if (goal === "FAT_LOSS") next = { ...next, reps: "12-15" };
        if (goal === "MUSCLE") next = { ...next, reps: "8-12" };
        if (goal === "STRENGTH" && /squat|bench|leg press|row|pulldown/i.test(next.nameEn)) {
          next = { ...next, reps: "5-8" };
        }
      }
      if (goal === "FAT_LOSS" && next.slug === "treadmill" && next.reps.includes("min")) {
        const minutes = Number.parseInt(next.reps, 10);
        next = { ...next, reps: `${Number.isFinite(minutes) ? minutes + 5 : 15} min` };
      }
      return [next];
    }),
  }));
  days = days.filter((day) => day.exercises.length > 0);

  const goalEn: Record<string, string> = {
    FAT_LOSS: "fat loss",
    MUSCLE: "muscle",
    STRENGTH: "strength",
    HEALTH: "general health",
  };
  const goalTe: Record<string, string> = {
    FAT_LOSS: "కొవ్వు తగ్గడం",
    MUSCLE: "కండ",
    STRENGTH: "బలం",
    HEALTH: "మొత్తం ఆరోగ్యం",
  };
  const bitsEn = [
    `Made for ${input.name || "you"}: ${goalEn[goal]}, ${level.toLowerCase()} level, using only the machines on this floor.`,
  ];
  const bitsTe = [
    `${input.name || "మీ"} కోసం: లక్ష్యం ${goalTe[goal]}, స్థాయి ${level === "BEGINNER" ? "కొత్తవారు" : level === "INTERMEDIATE" ? "మధ్యస్థం" : "అధునాతనం"}. ఈ జిమ్‌లో ఉన్న పరికరాలు మాత్రమే.`,
  ];
  if (input.heightCm && input.weightKg) {
    bitsEn.push(`Height ${input.heightCm} cm, weight ${input.weightKg} kg — the loading stays moderate until the movement is smooth.`);
    bitsTe.push(`ఎత్తు ${input.heightCm} సెం.మీ., బరువు ${input.weightKg} కిలోలు. కదలిక సాఫీగా వచ్చే వరకు బరువు మితంగా ఉంచండి.`);
  }
  if (flags.knee || flags.back || flags.shoulder) {
    bitsEn.push("You mentioned an injury. This is not a diagnosis. Please see a doctor. Movements that usually bother that area are left out.");
    bitsTe.push("మీరు గాయం చెప్పారు. ఇది వైద్య నిర్ధారణ కాదు. డాక్టర్‌ను కలవండి. ఆ భాగానికి ఇబ్బంది కలిగించే వ్యాయామాలను వదిలేశాం.");
  }
  return {
    level,
    goal,
    nameEn: `My week · ${goalEn[goal]}`,
    nameTe: `నా వారం · ${goalTe[goal]}`,
    summaryEn: bitsEn.join(" "),
    summaryTe: bitsTe.join(" "),
    days,
  };
}

export const EXERCISE_ALIASES: { test: RegExp; slug: string; nameEn: string; nameTe: string; video?: VideoKey }[] = [
  { test: /bench|బెంచ్/i, slug: "squat-rack", nameEn: "Bench press", nameTe: "బెంచ్ ప్రెస్", video: "bench" },
  { test: /squat|స్క్వాట్/i, slug: "squat-rack", nameEn: "Squat", nameTe: "స్క్వాట్", video: "squat" },
  { test: /lat pulldown|pulldown|పుల్.?డౌన్/i, slug: "lat-pulldown-row", nameEn: "Lat pulldown", nameTe: "ల్యాట్ పుల్‌డౌన్", video: "lat" },
  { test: /seated row|cable row|సీటెడ్ రో/i, slug: "lat-pulldown-row", nameEn: "Seated row", nameTe: "సీటెడ్ రో", video: "row" },
  { test: /t-?bar|landmine|టి.?బార్/i, slug: "tbar-row", nameEn: "T-bar row", nameTe: "టి-బార్ రో", video: "tbar" },
  { test: /\brow\b|రో/i, slug: "lat-pulldown-row", nameEn: "Seated row", nameTe: "సీటెడ్ రో", video: "row" },
  { test: /leg press|లెగ్ ప్రెస్/i, slug: "leg-press", nameEn: "Leg press", nameTe: "లెగ్ ప్రెస్", video: "legPress" },
  { test: /leg extension|ఎక్స్.?టెన్షన్/i, slug: "leg-extension-curl", nameEn: "Leg extension", nameTe: "లెగ్ ఎక్స్‌టెన్షన్", video: "legExt" },
  { test: /leg curl|hamstring curl|లెగ్ కర్ల్/i, slug: "leg-extension-curl", nameEn: "Leg curl", nameTe: "లెగ్ కర్ల్", video: "legCurl" },
  { test: /preacher|ప్రీచర్/i, slug: "preacher-curl", nameEn: "Preacher curl", nameTe: "ప్రీచర్ కర్ల్", video: "preacher" },
  { test: /rear delt|రియర్/i, slug: "pec-fly", nameEn: "Rear delt fly", nameTe: "రియర్ డెల్ట్ ఫ్లై", video: "rearDelt" },
  { test: /pec|fly|ఫ్లై/i, slug: "pec-fly", nameEn: "Pec fly", nameTe: "పెక్ ఫ్లై", video: "pecDeck" },
  { test: /curl|కర్ల్/i, slug: "biceps-curl", nameEn: "Biceps curl", nameTe: "బైసెప్స్ కర్ల్", video: "armMachine" },
  { test: /crunch|క్రంచ్/i, slug: "ab-crunch", nameEn: "Ab crunch", nameTe: "యాబ్ క్రంచ్", video: "crunch" },
  { test: /decline|డిక్లైన్/i, slug: "decline-ab", nameEn: "Decline sit-up", nameTe: "డిక్లైన్ సిట్-అప్", video: "decline" },
  { test: /hyper|హైపర్/i, slug: "hyperextension", nameEn: "Hyperextension", nameTe: "హైపర్‌ఎక్స్‌టెన్షన్", video: "hyper" },
  { test: /calf|కాల్ఫ్|పిక్క/i, slug: "seated-calf", nameEn: "Seated calf raise", nameTe: "సీటెడ్ కాల్ఫ్", video: "calf" },
  { test: /treadmill|walk|run|నడక|పరుగు/i, slug: "treadmill", nameEn: "Treadmill", nameTe: "ట్రెడ్‌మిల్", video: "treadmill" },
  { test: /dumbbell|డంబెల్/i, slug: "dumbbells", nameEn: "Dumbbell curl", nameTe: "డంబెల్ కర్ల్", video: "dbCurl" },
  { test: /cable|కేబుల్/i, slug: "cable-crossover", nameEn: "Cable fly", nameTe: "కేబుల్ ఫ్లై", video: "cableFly" },
];
