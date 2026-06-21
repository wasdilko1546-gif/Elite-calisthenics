export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface Program {
  slug: string;
  name: string;
  tagline: string;
  difficulty: Difficulty;
  weeks: number;
  sessionsPerWeek: number;
  category: "Pull" | "Push" | "Skill" | "Strength";
  description: string;
  schedule: { day: string; focus: string }[];
}

export const programs: Program[] = [
  {
    slug: "first-pull-up",
    name: "First Pull-up",
    tagline: "From zero to your first clean rep.",
    difficulty: "Beginner",
    weeks: 8,
    sessionsPerWeek: 3,
    category: "Pull",
    description:
      "A structured 8-week progression using negatives, scapular pulls, and band-assisted reps to build the strength for your first unassisted pull-up.",
    schedule: [
      { day: "Mon", focus: "Scapular strength + negatives" },
      { day: "Wed", focus: "Band-assisted pulls" },
      { day: "Fri", focus: "Hold work + accessory pulls" },
    ],
  },
  {
    slug: "first-dip",
    name: "First Dip",
    tagline: "Unlock pressing power on parallel bars.",
    difficulty: "Beginner",
    weeks: 6,
    sessionsPerWeek: 3,
    category: "Push",
    description:
      "Build the shoulder, tricep and chest endurance to perform your first strict dip with full range of motion.",
    schedule: [
      { day: "Mon", focus: "Support holds + negatives" },
      { day: "Wed", focus: "Band-assisted dips" },
      { day: "Fri", focus: "Push-up progressions" },
    ],
  },
  {
    slug: "strength-foundation",
    name: "Strength Foundation",
    tagline: "The base every athlete needs.",
    difficulty: "Beginner",
    weeks: 8,
    sessionsPerWeek: 4,
    category: "Strength",
    description:
      "Full-body foundational work — pull, push, hinge, core, mobility — designed to ready your body for advanced bar work.",
    schedule: [
      { day: "Mon", focus: "Upper push" },
      { day: "Tue", focus: "Core + mobility" },
      { day: "Thu", focus: "Upper pull" },
      { day: "Sat", focus: "Lower + grip" },
    ],
  },
  {
    slug: "ten-pull-ups",
    name: "10 Pull-ups",
    tagline: "Double-digit reps with perfect form.",
    difficulty: "Intermediate",
    weeks: 10,
    sessionsPerWeek: 4,
    category: "Pull",
    description:
      "Volume + intensity work to break through plateaus and lock in 10 consecutive clean pull-ups.",
    schedule: [
      { day: "Mon", focus: "High-volume sets" },
      { day: "Wed", focus: "Weighted pulls" },
      { day: "Fri", focus: "Pyramid sets" },
      { day: "Sun", focus: "Active recovery + grip" },
    ],
  },
  {
    slug: "twenty-dips",
    name: "20 Dips",
    tagline: "Pressing endurance unlocked.",
    difficulty: "Intermediate",
    weeks: 8,
    sessionsPerWeek: 4,
    category: "Push",
    description:
      "Combine weighted dips with high-volume sets to reach 20 clean parallel bar dips.",
    schedule: [
      { day: "Mon", focus: "Heavy dips" },
      { day: "Wed", focus: "Tempo + holds" },
      { day: "Fri", focus: "Volume sets" },
      { day: "Sun", focus: "Triceps accessory" },
    ],
  },
  {
    slug: "muscle-growth",
    name: "Muscle Growth",
    tagline: "Hypertrophy, calisthenics style.",
    difficulty: "Intermediate",
    weeks: 12,
    sessionsPerWeek: 5,
    category: "Strength",
    description:
      "Engineered for size — high-volume bodyweight hypertrophy work split across pull, push and legs.",
    schedule: [
      { day: "Mon", focus: "Pull volume" },
      { day: "Tue", focus: "Push volume" },
      { day: "Thu", focus: "Pull intensity" },
      { day: "Fri", focus: "Push intensity" },
      { day: "Sat", focus: "Legs + core" },
    ],
  },
  {
    slug: "muscle-up",
    name: "Muscle-Up",
    tagline: "Conquer the gap between pull and push.",
    difficulty: "Advanced",
    weeks: 12,
    sessionsPerWeek: 4,
    category: "Skill",
    description:
      "A skill-first program that builds the explosive pull, transition strength and ring/bar control for a strict muscle-up.",
    schedule: [
      { day: "Mon", focus: "Explosive pull-ups" },
      { day: "Wed", focus: "Transition drills" },
      { day: "Fri", focus: "Straight bar dips" },
      { day: "Sun", focus: "Skill practice" },
    ],
  },
  {
    slug: "front-lever",
    name: "Front Lever",
    tagline: "Master the iconic horizontal hold.",
    difficulty: "Advanced",
    weeks: 24,
    sessionsPerWeek: 4,
    category: "Skill",
    description:
      "Patient straight-arm strength progression — from tuck to advanced tuck to full front lever.",
    schedule: [
      { day: "Mon", focus: "Tuck holds" },
      { day: "Wed", focus: "Raises" },
      { day: "Fri", focus: "Negatives" },
      { day: "Sun", focus: "Core + scapula" },
    ],
  },
  {
    slug: "one-arm-pull-up",
    name: "One Arm Pull-Up",
    tagline: "The pinnacle of pulling strength.",
    difficulty: "Advanced",
    weeks: 24,
    sessionsPerWeek: 3,
    category: "Pull",
    description:
      "Archer pulls, weighted pulls and one-arm negatives — a long, disciplined road to the OAPU.",
    schedule: [
      { day: "Mon", focus: "Weighted pulls" },
      { day: "Wed", focus: "Archer + assisted OAPU" },
      { day: "Fri", focus: "Negatives + holds" },
    ],
  },
];

export type ExerciseCategory =
  | "Pull-ups"
  | "Dips"
  | "Core"
  | "Legs"
  | "Grip"
  | "Strength"
  | "Mobility";

export interface Exercise {
  slug: string;
  name: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  description: string;
  muscles: string[];
}

export const exerciseCategories: ExerciseCategory[] = [
  "Pull-ups",
  "Dips",
  "Core",
  "Legs",
  "Grip",
  "Strength",
  "Mobility",
];

export const exercises: Exercise[] = [
  { slug: "dead-hang", name: "Dead Hang", category: "Grip", difficulty: "Beginner", description: "Passive hang from the bar. Builds grip endurance and decompresses the spine.", muscles: ["Grip", "Forearms", "Shoulders"] },
  { slug: "scapular-pull", name: "Scapular Pull", category: "Pull-ups", difficulty: "Beginner", description: "From a dead hang, retract and depress the scapula without bending the elbows.", muscles: ["Lats", "Lower traps"] },
  { slug: "negative-pull-up", name: "Negative Pull-Up", category: "Pull-ups", difficulty: "Beginner", description: "Jump to the top position and lower yourself slowly under control.", muscles: ["Lats", "Biceps"] },
  { slug: "band-pull-up", name: "Band-Assisted Pull-Up", category: "Pull-ups", difficulty: "Beginner", description: "Pull-up with a resistance band looped under your knees for assistance.", muscles: ["Lats", "Biceps"] },
  { slug: "strict-pull-up", name: "Strict Pull-Up", category: "Pull-ups", difficulty: "Intermediate", description: "Full range, dead hang to chin-over-bar, no kipping.", muscles: ["Lats", "Biceps", "Forearms"] },
  { slug: "archer-pull-up", name: "Archer Pull-Up", category: "Pull-ups", difficulty: "Advanced", description: "Pull mostly with one arm while the other extends out along the bar.", muscles: ["Lats", "Biceps", "Core"] },
  { slug: "muscle-up", name: "Muscle-Up", category: "Pull-ups", difficulty: "Advanced", description: "Explosive pull through to a transition above the bar, ending in a dip position.", muscles: ["Lats", "Chest", "Triceps"] },
  { slug: "support-hold", name: "Support Hold", category: "Dips", difficulty: "Beginner", description: "Stable hold at the top of the dip position with locked-out arms.", muscles: ["Triceps", "Chest", "Shoulders"] },
  { slug: "strict-dip", name: "Strict Dip", category: "Dips", difficulty: "Intermediate", description: "Full ROM parallel bar dip — shoulders below elbows at the bottom.", muscles: ["Triceps", "Chest", "Shoulders"] },
  { slug: "weighted-dip", name: "Weighted Dip", category: "Dips", difficulty: "Advanced", description: "Strict dip with added weight via belt for maximum pressing strength.", muscles: ["Triceps", "Chest"] },
  { slug: "hollow-body-hold", name: "Hollow Body Hold", category: "Core", difficulty: "Beginner", description: "Lower back pinned, legs and shoulders off the floor. The foundation of every skill.", muscles: ["Core", "Hip flexors"] },
  { slug: "l-sit", name: "L-Sit", category: "Core", difficulty: "Intermediate", description: "Support hold with legs extended straight out parallel to the floor.", muscles: ["Core", "Triceps", "Hip flexors"] },
  { slug: "front-lever-tuck", name: "Tuck Front Lever", category: "Core", difficulty: "Intermediate", description: "Hanging straight-arm hold with knees tucked toward the chest, body horizontal.", muscles: ["Lats", "Core"] },
  { slug: "front-lever", name: "Front Lever", category: "Core", difficulty: "Advanced", description: "Hanging hold with body fully horizontal, parallel to the ground.", muscles: ["Lats", "Core", "Shoulders"] },
  { slug: "pistol-squat", name: "Pistol Squat", category: "Legs", difficulty: "Advanced", description: "Single-leg full-depth squat with the free leg extended forward.", muscles: ["Quads", "Glutes", "Core"] },
  { slug: "shrimp-squat", name: "Shrimp Squat", category: "Legs", difficulty: "Advanced", description: "Single-leg squat with the trailing knee touching down behind you.", muscles: ["Quads", "Glutes"] },
  { slug: "bulgarian-split", name: "Bulgarian Split Squat", category: "Legs", difficulty: "Intermediate", description: "Rear-foot elevated split squat for unilateral lower-body strength.", muscles: ["Quads", "Glutes"] },
  { slug: "fingertip-hang", name: "Fingertip Hang", category: "Grip", difficulty: "Advanced", description: "Hang from the bar using only the fingertips for elite grip strength.", muscles: ["Forearms", "Grip"] },
  { slug: "shoulder-dislocates", name: "Shoulder Dislocates", category: "Mobility", difficulty: "Beginner", description: "Pass-throughs with a band or stick to open the shoulder girdle.", muscles: ["Shoulders", "Thoracic spine"] },
  { slug: "german-hang", name: "German Hang", category: "Mobility", difficulty: "Intermediate", description: "Skin-the-cat hold for shoulder mobility and stability.", muscles: ["Shoulders", "Lats"] },
  { slug: "push-up", name: "Push-Up", category: "Strength", difficulty: "Beginner", description: "The foundational pressing movement — control, full ROM, tight core.", muscles: ["Chest", "Triceps", "Core"] },
  { slug: "pseudo-planche-pushup", name: "Pseudo Planche Push-Up", category: "Strength", difficulty: "Intermediate", description: "Push-up with hands at waist level and shoulders leaned forward.", muscles: ["Chest", "Shoulders", "Core"] },
  { slug: "planche-lean", name: "Planche Lean", category: "Strength", difficulty: "Advanced", description: "Lean forward in plank to load the shoulders for planche progressions.", muscles: ["Shoulders", "Core"] },
  { slug: "handstand-hold", name: "Handstand Hold", category: "Strength", difficulty: "Intermediate", description: "Free-standing or wall handstand for shoulder strength and balance.", muscles: ["Shoulders", "Core"] },
];
