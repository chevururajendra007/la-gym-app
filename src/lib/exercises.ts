export type ExerciseSeed = {
  slug: string;
  nameEn: string;
  nameTe: string;
  equipmentSlug: string;
  musclesEn: string;
  startEn: string;
  moveEn: string;
  finishEn: string;
  viewNote: string;
  breathingEn: string;
  postureEn: string;
  mistakesEn: string;
  safetyEn: string;
  demoUrl: string;
  demoSource: string;
  demoLicense: string;
  demoStatus: string;
  sort: number;
};

function ex(
  sort: number,
  slug: string,
  nameEn: string,
  nameTe: string,
  equipmentSlug: string,
  musclesEn: string,
  startEn: string,
  moveEn: string,
  finishEn: string,
  extra: Partial<ExerciseSeed> = {},
): ExerciseSeed {
  return {
    slug,
    nameEn,
    nameTe,
    equipmentSlug,
    musclesEn,
    startEn,
    moveEn,
    finishEn,
    viewNote: extra.viewNote || "Front view is enough for this gym machine.",
    breathingEn: extra.breathingEn || "Breathe out on the effort. Breathe in on the return.",
    postureEn: extra.postureEn || "Keep the ribs down and the neck long.",
    mistakesEn: extra.mistakesEn || "Rushing the rep or using momentum.",
    safetyEn: extra.safetyEn || "Use a load you can control. Stop if a joint pinches and see a doctor for pain.",
    demoUrl: extra.demoUrl || "",
    demoSource: extra.demoSource || "",
    demoLicense: extra.demoLicense || "",
    demoStatus: extra.demoUrl ? "licensed" : "placeholder",
    sort,
  };
}

export const EXERCISES: ExerciseSeed[] = [
  ex(1, "chest-press-fly", "Chest fly", "ఛాతీ ఫ్లై", "pec-fly", "Chest", "Sit tall, handles at chest height, soft elbows.", "Bring the handles together in front of the chest.", "Pause, then open the arms slowly.", { viewNote: "Front view shows the arm path. Side view shows the chest staying up.", demoUrl: "https://videos.pexels.com/video-files/4921622/4921622-hd_1920_1080_25fps.mp4", demoSource: "Pexels video 4921622, Antoni Shkraba, pec deck chest fly", demoLicense: "Pexels License" }),
  ex(2, "lat-pulldown", "Lat pulldown", "ల్యాట్ పుల్‌డౌన్", "lat-pulldown-row", "Back and biceps", "Sit with thighs locked, arms long, chest up.", "Pull the bar to the upper chest. Elbows travel down.", "Bar near the upper chest, shoulder blades down.", { viewNote: "Front view shows elbow path. Do not pull behind the neck.", demoUrl: "https://videos.pexels.com/video-files/5983521/5983521-hd_1920_1080_30fps.mp4", demoSource: "Pexels video 5983521, thiha soe, lat pulldown", demoLicense: "Pexels License" }),
  ex(3, "seated-row", "Seated row", "సీటెడ్ రో", "lat-pulldown-row", "Mid back and biceps", "Sit tall, arms long, slight bend in the knees.", "Pull the handle to the belly. Squeeze the shoulder blades.", "Handle at the belly, chest still up.", { viewNote: "Side view shows the torso staying still.", demoUrl: "https://videos.pexels.com/video-files/4367635/4367635-hd_1920_1080_30fps.mp4", demoSource: "Pexels video 4367635, Pavel Danilyuk, seated cable row", demoLicense: "Pexels License" }),
  ex(4, "leg-press", "Leg press", "లెగ్ ప్రెస్", "leg-press", "Quads, glutes, hamstrings", "Back and hips on the pad. Feet shoulder width on the platform.", "Lower until the thighs come toward the chest, knees over toes.", "Press up without slamming the knees straight.", { viewNote: "Side view shows depth. Front view shows knee tracking.", demoUrl: "https://videos.pexels.com/video-files/35585571/15079381_1080_1920_30fps.mp4", demoSource: "Pexels video 35585571, khezez, leg press", demoLicense: "Pexels License" }),
  ex(5, "leg-extension", "Leg extension", "లెగ్ ఎక్స్‌టెన్షన్", "leg-extension-curl", "Quadriceps", "Sit back, knee lined up with the pivot, pad on the lower shin.", "Straighten the knees without kicking.", "Legs nearly straight, then lower slowly.", { viewNote: "Side view shows the knee path." }),
  ex(6, "leg-curl", "Leg curl", "లెగ్ కర్ల్", "leg-extension-curl", "Hamstrings", "Set the pad above the heels. Hips stay on the seat or bench.", "Curl the heels toward you.", "Pause, then lower without the hips lifting.", { viewNote: "Side view shows the hips staying down." }),
  ex(7, "shoulder-press", "Shoulder press", "షోల్డర్ ప్రెస్", "dumbbells", "Shoulders and triceps", "Sit or stand tall, dumbbells at shoulder height, palms forward.", "Press up until the arms are long, without leaning back.", "Lower to shoulder height.", { viewNote: "Front view shows both arms. Side view shows the ribs staying down.", demoUrl: "https://videos.pexels.com/video-files/29569376/12727794_1080_1920_60fps.mp4", demoSource: "Pexels video 29569376, Jullian Production, seated dumbbell shoulder press", demoLicense: "Pexels License" }),
  ex(8, "bicep-curl", "Bicep curl", "బైసెప్ కర్ల్", "dumbbells", "Biceps", "Stand tall, dumbbells at the sides, palms forward.", "Curl up without swinging the elbows forward.", "Lower until the arms are long.", { viewNote: "Side view shows the elbow staying by the ribs.", demoUrl: "https://videos.pexels.com/video-files/4921648/4921648-hd_1066_1920_25fps.mp4", demoSource: "Pexels video 4921648, Antoni Shkraba, seated dumbbell curl", demoLicense: "Pexels License" }),
  ex(9, "tricep-pushdown", "Tricep pushdown", "ట్రైసెప్ పుష్‌డౌన్", "cable-crossover", "Triceps", "Stand tall, elbows by the sides, handle at chest height.", "Push the handle down until the arms are straight.", "Return until the forearms are about parallel to the floor.", { viewNote: "Side view shows the elbows staying still.", demoUrl: "https://videos.pexels.com/video-files/6892534/6892534-uhd_2160_3840_25fps.mp4", demoSource: "Pexels video 6892534, Kampus Production, cable triceps pushdown", demoLicense: "Pexels License" }),
  ex(10, "treadmill-walk", "Treadmill walk", "ట్రెడ్‌మిల్ నడక", "treadmill", "Heart, lungs and legs", "Stand on the side rails. Start the belt slowly.", "Step on and walk tall. Arms swing naturally.", "Slow the belt, hold the rails, then step off.", { viewNote: "Side view shows posture. No need to hold the rails while walking.", demoUrl: "https://videos.pexels.com/video-files/27861377/12246645_1920_1080_30fps.mp4", demoSource: "Pexels video 27861377, Nothing Ahead, person on a treadmill", demoLicense: "Pexels License" }),
  ex(11, "dumbbell-row", "Dumbbell row", "డంబెల్ రో", "dumbbells", "Back and biceps", "One knee and hand on a bench, back flat, dumbbell hanging.", "Pull the dumbbell to the hip.", "Lower until the arm is long.", { viewNote: "Side view shows the back staying flat." }),
  ex(12, "goblet-squat", "Dumbbell squat", "డంబెల్ స్క్వాట్", "dumbbells", "Quads and glutes", "Hold one dumbbell at the chest. Feet about shoulder width.", "Sit down between the hips. Knees track over the toes.", "Stand up by pushing the floor away.", { viewNote: "Side view shows depth. Front view shows the knees." }),
  ex(13, "barbell-squat", "Barbell squat", "బార్‌బెల్ స్క్వాట్", "squat-rack", "Legs, glutes and trunk", "Bar on the upper back, feet set, safety pins in place.", "Sit down with the chest up.", "Stand tall without the knees caving in.", { viewNote: "Side view shows depth. Front view shows knee tracking.", safetyEn: "Use the rack stops or a spotter. See a doctor if the knees or back hurt.", demoUrl: "https://videos.pexels.com/video-files/35585586/15079425_1080_1920_30fps.mp4", demoSource: "Pexels video 35585586, khezez, barbell squat in a rack", demoLicense: "Pexels License" }),
  ex(14, "machine-curl", "Machine biceps curl", "మెషిన్ బైసెప్ కర్ల్", "biceps-curl", "Biceps", "Upper arms on the pad, chest against the support.", "Curl the handles up.", "Lower slowly without the elbows lifting.", { viewNote: "Side view shows the upper arm staying on the pad." }),
  ex(15, "rear-delt-fly", "Rear delt fly", "రియర్ డెల్ట్ ఫ్లై", "pec-fly", "Rear shoulders", "Face the pad, handles in front, soft elbows.", "Open the arms out to the sides.", "Return slowly without shrugging.", { viewNote: "Front view shows the arm path." }),
];
