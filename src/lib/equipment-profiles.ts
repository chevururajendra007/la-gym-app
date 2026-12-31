export type EquipmentProfile = {
  purposeEn: string;
  beginnerEn: string;
  intermediateEn: string;
  advancedEn: string;
  setsReps: string;
  mistakesEn: string;
  safetyEn: string;
};

const fallback: EquipmentProfile = {
  purposeEn: "Train the muscles named on this machine, using the gym's own equipment.",
  beginnerEn: "Ask the desk to set the seat. Use a light load and stop if a joint pinches.",
  intermediateEn: "Use a full controlled range. Rest about a minute between sets.",
  advancedEn: "Add load only after every rep looks the same. Keep the same tempo.",
  setsReps: "3 sets of 8–12",
  mistakesEn: "Swinging, holding the breath, and using a load that changes the path.",
  safetyEn: "Check pins and pads before the set. Stop and tell the desk if something feels wrong. See a doctor for pain.",
};

export const EQUIPMENT_PROFILES: Record<string, EquipmentProfile> = {
  dumbbells: {
    purposeEn: "Free-weight presses, rows, curls and raises.",
    beginnerEn: "Start with a pair you can lift for 12 smooth reps. Stand tall.",
    intermediateEn: "Control the lower for two seconds. Keep wrists straight.",
    advancedEn: "Use the heaviest pair that still lets the last rep match the first.",
    setsReps: "3 sets of 8–12",
    mistakesEn: "Swinging the torso or letting the wrists bend back.",
    safetyEn: "Do not drop dumbbells on the floor near other people. Put them back on the rack.",
  },
  treadmill: {
    purposeEn: "Walking, incline walking and easy running for the heart and legs.",
    beginnerEn: "Start with a flat walk. Hold the rails only while stepping on.",
    intermediateEn: "Add a small incline. Keep a pace where you can still speak.",
    advancedEn: "Use intervals only after easy walking feels comfortable.",
    setsReps: "10–20 minutes",
    mistakesEn: "Holding the rails the whole time or stepping off a moving belt.",
    safetyEn: "Clip the safety key if the machine has one. Stop the belt before stepping off.",
  },
  "cable-crossover": {
    purposeEn: "Cable flyes, presses, rows and pushdowns.",
    beginnerEn: "Set both pulleys at the same height. Use a light stack.",
    intermediateEn: "Keep a soft elbow bend and bring the handles together without banging them.",
    advancedEn: "Pause for a second when the hands meet, then return slowly.",
    setsReps: "3 sets of 10–12",
    mistakesEn: "Using the shoulders to swing the handles.",
    safetyEn: "Check that the handle is clipped before you pull.",
  },
  "lat-pulldown-row": {
    purposeEn: "Lat pulldown for the upper back and seated row for the mid back.",
    beginnerEn: "Sit with thighs under the pads. Pull the bar to the upper chest, not behind the neck.",
    intermediateEn: "Lead with the elbows and pause when the shoulder blades squeeze.",
    advancedEn: "Use a full stretch at the top without letting the stack slam.",
    setsReps: "3 sets of 8–12",
    mistakesEn: "Leaning far back or pulling behind the neck.",
    safetyEn: "Keep the thighs locked under the pad so the seat does not lift.",
  },
  "cable-attachments": {
    purposeEn: "Lat bar and handles for the pulldown and row station.",
    beginnerEn: "Clip the attachment fully before the first pull.",
    intermediateEn: "Wide grip for the lats, closer grip when the arms should help more.",
    advancedEn: "Change grip only between sets, never mid-rep.",
    setsReps: "Use with the pulldown and row plan",
    mistakesEn: "Pulling before the clip is closed.",
    safetyEn: "Keep grips dry. Tell the desk if a cable frays.",
  },
  "biceps-curl": {
    purposeEn: "Seated biceps curls on the machine pad.",
    beginnerEn: "Set the seat so the upper arms rest on the pad.",
    intermediateEn: "Curl without lifting the elbows. Lower slowly.",
    advancedEn: "Pause at the top, then take three seconds to lower.",
    setsReps: "3 sets of 10–12",
    mistakesEn: "Lifting the elbows or bouncing out of the bottom.",
    safetyEn: "Stop if the elbow pinches. Do not force a heavier stack.",
  },
  "pec-fly": {
    purposeEn: "Pec fly for the chest and rear-delt fly for the back of the shoulders.",
    beginnerEn: "Set the seat so the handles sit at chest height.",
    intermediateEn: "Pec fly: soft elbows, bring the pads together. Rear delt: face the pads.",
    advancedEn: "Slow the return so the chest or rear shoulders stay loaded.",
    setsReps: "3 sets of 10–12",
    mistakesEn: "Shrugging or slamming the pads together.",
    safetyEn: "Keep the back against the pad. Stop if the shoulder pinches.",
  },
  "leg-extension-curl": {
    purposeEn: "Leg extension for the front thigh and leg curl for the back thigh.",
    beginnerEn: "Line the knee up with the machine pivot.",
    intermediateEn: "Extension: straighten without slamming. Curl: keep the hips down.",
    advancedEn: "Pause briefly at the end of each rep.",
    setsReps: "3 sets of 10–12",
    mistakesEn: "Using momentum or lifting the hips on the curl.",
    safetyEn: "Do not lock the knee hard at the top of the extension.",
  },
  "leg-press": {
    purposeEn: "45 degree leg press for thighs, glutes and hamstrings.",
    beginnerEn: "Feet about shoulder width. Lower only as far as the hips stay down.",
    intermediateEn: "Knees track over the toes. Press without locking the knees hard.",
    advancedEn: "Use a deeper controlled range if the lower back stays flat.",
    setsReps: "3 sets of 8–12",
    mistakesEn: "Letting the knees cave in or dropping the sled.",
    safetyEn: "Set the safety stops before the set. Never release the sled unlocked.",
  },
  hyperextension: {
    purposeEn: "Hip hinge work for the lower back, glutes and hamstrings.",
    beginnerEn: "Pads at the hips. Move only until the body is a straight line.",
    intermediateEn: "Fold at the hips, not the neck. Squeeze the glutes to rise.",
    advancedEn: "Add a slow pause at the top. Do not hyperextend past a straight line.",
    setsReps: "2–3 sets of 8–12",
    mistakesEn: "Rounding hard or swinging up.",
    safetyEn: "Skip this if the lower back hurts and see a doctor.",
  },
  "back-extension": {
    purposeEn: "Back extension for the lower back and glutes.",
    beginnerEn: "Secure the ankles. Lift the chest with a small range.",
    intermediateEn: "Squeeze the glutes. Keep the neck in line with the spine.",
    advancedEn: "Hold one second at the top without jerking.",
    setsReps: "2–3 sets of 10",
    mistakesEn: "Jerking or throwing the head back.",
    safetyEn: "A small range is enough. Stop if the back pinches.",
  },
  "preacher-curl": {
    purposeEn: "Supported biceps curls on the preacher bench.",
    beginnerEn: "Armpits sit on the top of the pad. Use a light bar.",
    intermediateEn: "Curl without lifting the shoulders. Lower until the arms are almost straight.",
    advancedEn: "Do not bounce out of the bottom stretch.",
    setsReps: "3 sets of 8–12",
    mistakesEn: "Swinging or forcing the elbow straight.",
    safetyEn: "Stop short of a painful elbow lockout.",
  },
  "ab-crunch": {
    purposeEn: "Machine crunch for the abdominals.",
    beginnerEn: "Pad on the upper chest. Use a light stack.",
    intermediateEn: "Curl the ribs toward the hips. Do not pull with the arms.",
    advancedEn: "Pause briefly in the crunch, then return slowly.",
    setsReps: "3 sets of 10–15",
    mistakesEn: "Pulling with the neck or the arms.",
    safetyEn: "Keep the movement small if the neck strains.",
  },
  "seated-calf": {
    purposeEn: "Seated calf raises for the calves.",
    beginnerEn: "Balls of the feet on the platform. Use a light load.",
    intermediateEn: "Drop the heels, then rise as high as you can. Pause at the top.",
    advancedEn: "Add plates only after the movement is smooth.",
    setsReps: "3 sets of 12–15",
    mistakesEn: "Bouncing at the bottom.",
    safetyEn: "Keep the knees tracking forward. Do not let the pad slip.",
  },
  "tbar-row": {
    purposeEn: "Landmine T-bar row for the back.",
    beginnerEn: "Hinge at the hips with a flat back. Start with an empty sleeve.",
    intermediateEn: "Pull the handle to the lower chest. Squeeze the shoulder blades.",
    advancedEn: "Keep the torso still. Do not turn the row into a shrug.",
    setsReps: "3 sets of 8–10",
    mistakesEn: "Rounding the spine or standing up as you pull.",
    safetyEn: "Set the bar securely in the landmine. Keep the area clear behind you.",
  },
  "decline-ab": {
    purposeEn: "Decline bench for sit-ups and ab work.",
    beginnerEn: "Lock the ankles under the rollers. Use a small range.",
    intermediateEn: "Lower with control and curl back up.",
    advancedEn: "Add a pause at the top without pulling the neck.",
    setsReps: "2–3 sets of 8–12",
    mistakesEn: "Yanking the neck or dropping quickly.",
    safetyEn: "Check the ankle rollers before you lie back.",
  },
  "squat-rack": {
    purposeEn: "Squat rack and barbell for squats and bench work. The photo is the decline bench and rack together.",
    beginnerEn: "Set the bar at chest height. Use an empty bar or light plates.",
    intermediateEn: "Squat to a depth you can control. Keep the chest up.",
    advancedEn: "Use the stops or a spotter when the bar is heavy.",
    setsReps: "3 sets of 5–8",
    mistakesEn: "Knees caving in or heels lifting.",
    safetyEn: "Set the safety pins. Do not squat heavy without stops or a spotter.",
  },
  "cambered-bar": {
    purposeEn: "Cambered bar for curls and rows, easier on the wrists.",
    beginnerEn: "Use it on the preacher bench or standing with a light load.",
    intermediateEn: "The bend keeps the wrists neutral. Do not swing.",
    advancedEn: "On rows, the pads keep the bar off the body.",
    setsReps: "3 sets of 8–12",
    mistakesEn: "Using momentum to finish the curl.",
    safetyEn: "Load both sides evenly.",
  },
};

export function profileFor(slug: string): EquipmentProfile {
  return EQUIPMENT_PROFILES[slug] ?? fallback;
}
