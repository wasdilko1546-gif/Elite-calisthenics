export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface Program {
  slug: string;
  name: string;
  nameRu: string;
  tagline: string;
  taglineRu: string;
  difficulty: Difficulty;
  weeks: number;
  sessionsPerWeek: number;
  category: "Pull" | "Push" | "Skill" | "Strength";
  description: string;
  descriptionRu: string;
  schedule: { day: string; focus: string; focusRu: string }[];
  /** "starter" → free, "pro" → requires Pro, "elite" → requires Elite */
  requiredPlan?: "starter" | "pro" | "elite";
}

export const programs: Program[] = [
  {
    slug: "first-pull-up",
    name: "First Pull-up",
    nameRu: "Первое подтягивание",
    tagline: "From zero to your first clean rep.",
    taglineRu: "С нуля до первого чистого повторения.",
    difficulty: "Beginner",
    weeks: 8,
    sessionsPerWeek: 3,
    category: "Pull",
    description:
      "A structured 8-week progression using negatives, scapular pulls, and band-assisted reps to build the strength for your first unassisted pull-up.",
    descriptionRu:
      "Пошаговая программа: негативы, скапулярные подтягивания и работа с резинкой для постепенного освоения первого подтягивания.",
    schedule: [
      { day: "Mon", focus: "Scapular strength + negatives", focusRu: "Скапулярные + негативы" },
      { day: "Wed", focus: "Band-assisted pulls", focusRu: "Подтягивания с резинкой" },
      { day: "Fri", focus: "Hold work + accessory pulls", focusRu: "Удержания + вспомогательные" },
    ],
    requiredPlan: "starter",
  },
  {
    slug: "first-dip",
    name: "First Dip",
    nameRu: "Первое отжимание на брусьях",
    tagline: "Unlock pressing power on parallel bars.",
    taglineRu: "Открой силу жима на брусьях.",
    difficulty: "Beginner",
    weeks: 6,
    sessionsPerWeek: 3,
    category: "Push",
    description:
      "Build the shoulder, tricep and chest endurance to perform your first strict dip with full range of motion.",
    descriptionRu:
      "Наращивай силу плеч, трицепсов и груди до первого строгого отжимания на брусьях с полной амплитудой.",
    schedule: [
      { day: "Mon", focus: "Support holds + negatives", focusRu: "Удержания на прямых руках + негативы" },
      { day: "Wed", focus: "Band-assisted dips", focusRu: "Брусья с резинкой" },
      { day: "Fri", focus: "Push-up progressions", focusRu: "Прогрессии отжиманий" },
    ],
    requiredPlan: "starter",
  },
  {
    slug: "strength-foundation",
    name: "Strength Foundation",
    nameRu: "Фундамент силы",
    tagline: "The base every athlete needs.",
    taglineRu: "База, нужная каждому атлету.",
    difficulty: "Beginner",
    weeks: 8,
    sessionsPerWeek: 4,
    category: "Strength",
    description:
      "Full-body foundational work — pull, push, hinge, core, mobility — designed to ready your body for advanced bar work.",
    descriptionRu:
      "Общая база — тяга, жим, наклоны, кор и мобильность — готовит тело к сложной работе на турнике.",
    schedule: [
      { day: "Mon", focus: "Upper push", focusRu: "Верх — жимовые" },
      { day: "Tue", focus: "Core + mobility", focusRu: "Кор + мобильность" },
      { day: "Thu", focus: "Upper pull", focusRu: "Верх — тяговые" },
      { day: "Sat", focus: "Lower + grip", focusRu: "Ноги + хват" },
    ],
    requiredPlan: "starter",
  },
  {
    slug: "ten-pull-ups",
    name: "10 Pull-ups",
    nameRu: "10 подтягиваний",
    tagline: "Double-digit reps with perfect form.",
    taglineRu: "Двузначные числа с идеальной техникой.",
    difficulty: "Intermediate",
    weeks: 10,
    sessionsPerWeek: 4,
    category: "Pull",
    description:
      "Volume + intensity work to break through plateaus and lock in 10 consecutive clean pull-ups.",
    descriptionRu:
      "Объём + интенсивность: пробей плато и закрепи 10 чистых подтягиваний подряд.",
    schedule: [
      { day: "Mon", focus: "High-volume sets", focusRu: "Объёмные подходы" },
      { day: "Wed", focus: "Weighted pulls", focusRu: "Подтягивания с весом" },
      { day: "Fri", focus: "Pyramid sets", focusRu: "Пирамидные подходы" },
      { day: "Sun", focus: "Active recovery + grip", focusRu: "Активное восстановление + хват" },
    ],
    requiredPlan: "pro",
  },
  {
    slug: "twenty-dips",
    name: "20 Dips",
    nameRu: "20 брусьев",
    tagline: "Pressing endurance unlocked.",
    taglineRu: "Открой жимовую выносливость.",
    difficulty: "Intermediate",
    weeks: 8,
    sessionsPerWeek: 4,
    category: "Push",
    description:
      "Combine weighted dips with high-volume sets to reach 20 clean parallel bar dips.",
    descriptionRu:
      "Совмести брусья с весом и объёмные подходы — до 20 чистых отжиманий на брусьях.",
    schedule: [
      { day: "Mon", focus: "Heavy dips", focusRu: "Тяжёлые брусья" },
      { day: "Wed", focus: "Tempo + holds", focusRu: "Темпо + удержания" },
      { day: "Fri", focus: "Volume sets", focusRu: "Объёмные подходы" },
      { day: "Sun", focus: "Triceps accessory", focusRu: "Трицепс — вспомогательные" },
    ],
    requiredPlan: "pro",
  },
  {
    slug: "muscle-growth",
    name: "Muscle Growth",
    nameRu: "Набор массы",
    tagline: "Hypertrophy, calisthenics style.",
    taglineRu: "Гипертрофия в стиле калистеники.",
    difficulty: "Intermediate",
    weeks: 12,
    sessionsPerWeek: 5,
    category: "Strength",
    description:
      "Engineered for size — high-volume bodyweight hypertrophy work split across pull, push and legs.",
    descriptionRu:
      "Программа под массу — большой объём на тягу, жим и ноги с собственным весом.",
    schedule: [
      { day: "Mon", focus: "Pull volume", focusRu: "Тяга — объём" },
      { day: "Tue", focus: "Push volume", focusRu: "Жим — объём" },
      { day: "Thu", focus: "Pull intensity", focusRu: "Тяга — интенсивность" },
      { day: "Fri", focus: "Push intensity", focusRu: "Жим — интенсивность" },
      { day: "Sat", focus: "Legs + core", focusRu: "Ноги + кор" },
    ],
    requiredPlan: "pro",
  },
  {
    slug: "muscle-up",
    name: "Muscle-Up",
    nameRu: "Выход силой",
    tagline: "Conquer the gap between pull and push.",
    taglineRu: "Соедини тягу и жим в одном движении.",
    difficulty: "Advanced",
    weeks: 12,
    sessionsPerWeek: 4,
    category: "Skill",
    description:
      "A skill-first program that builds the explosive pull, transition strength and ring/bar control for a strict muscle-up.",
    descriptionRu:
      "Навыковая программа: взрывная тяга, сила перехода и контроль турника до строгого выхода силой.",
    schedule: [
      { day: "Mon", focus: "Explosive pull-ups", focusRu: "Взрывные подтягивания" },
      { day: "Wed", focus: "Transition drills", focusRu: "Отработка перехода" },
      { day: "Fri", focus: "Straight bar dips", focusRu: "Отжимания на прямом турнике" },
      { day: "Sun", focus: "Skill practice", focusRu: "Практика навыка" },
    ],
    requiredPlan: "elite",
  },
  {
    slug: "front-lever",
    name: "Front Lever",
    nameRu: "Передний вис (Front Lever)",
    tagline: "Master the iconic horizontal hold.",
    taglineRu: "Освой знаменитый горизонтальный вис.",
    difficulty: "Advanced",
    weeks: 24,
    sessionsPerWeek: 4,
    category: "Skill",
    description:
      "Patient straight-arm strength progression — from tuck to advanced tuck to full front lever.",
    descriptionRu:
      "Терпеливая прогрессия на прямых руках: от группировки к продвинутой группировке и полному Front Lever.",
    schedule: [
      { day: "Mon", focus: "Tuck holds", focusRu: "Удержания в группировке" },
      { day: "Wed", focus: "Raises", focusRu: "Подъёмы" },
      { day: "Fri", focus: "Negatives", focusRu: "Негативы" },
      { day: "Sun", focus: "Core + scapula", focusRu: "Кор + лопатки" },
    ],
    requiredPlan: "elite",
  },
  {
    slug: "one-arm-pull-up",
    name: "One Arm Pull-Up",
    nameRu: "Подтягивание на одной руке",
    tagline: "The pinnacle of pulling strength.",
    taglineRu: "Вершина тяговой силы.",
    difficulty: "Advanced",
    weeks: 24,
    sessionsPerWeek: 3,
    category: "Pull",
    description:
      "Archer pulls, weighted pulls and one-arm negatives — a long, disciplined road to the OAPU.",
    descriptionRu:
      "Лучник, подтягивания с весом и негативы на одной руке — долгий и дисциплинированный путь к OAPU.",
    schedule: [
      { day: "Mon", focus: "Weighted pulls", focusRu: "Подтягивания с весом" },
      { day: "Wed", focus: "Archer + assisted OAPU", focusRu: "Лучник + OAPU с помощью" },
      { day: "Fri", focus: "Negatives + holds", focusRu: "Негативы + удержания" },
    ],
    requiredPlan: "elite",
  },
  {
    slug: "pro-hypertrophy-bars",
    name: "PRO Bar Hypertrophy",
    nameRu: "PRO Гипертрофия на брусьях",
    tagline: "Pro-only 12-week mass block on bars.",
    taglineRu: "12-недельный блок массы только для PRO.",
    difficulty: "Intermediate",
    weeks: 12,
    sessionsPerWeek: 4,
    category: "Strength",
    description:
      "A PRO-exclusive hypertrophy block: weighted pull-ups and dips, tempo work, mechanical drop sets and a deload every fourth week.",
    descriptionRu:
      "Эксклюзивный для PRO блок гипертрофии: подтягивания и брусья с весом, темповая работа, механические дроп-сеты и разгрузка каждую 4-ю неделю.",
    schedule: [
      { day: "Mon", focus: "Heavy weighted pull", focusRu: "Тяжёлая тяга с весом" },
      { day: "Tue", focus: "Weighted dips + chest", focusRu: "Брусья с весом + грудь" },
      { day: "Thu", focus: "Volume pull + rows", focusRu: "Объёмная тяга + тяги" },
      { day: "Sat", focus: "Push volume + core", focusRu: "Объём жима + кор" },
    ],
    requiredPlan: "pro",
  },
  {
    slug: "pro-explosive-power",
    name: "PRO Explosive Power",
    nameRu: "PRO Взрывная сила",
    tagline: "Pro-only power block for clean muscle-ups.",
    taglineRu: "Силовой блок для чистых выходов — только PRO.",
    difficulty: "Intermediate",
    weeks: 10,
    sessionsPerWeek: 3,
    category: "Pull",
    description:
      "PRO-exclusive plyometric pulling: explosive pull-ups, high pulls, transition drills and jump dips to build rate of force development.",
    descriptionRu:
      "Эксклюзивный для PRO плиометрический блок: взрывные подтягивания, высокие тяги, отработка перехода и прыжковые брусья для скорости развития усилия.",
    schedule: [
      { day: "Mon", focus: "Explosive pull-ups", focusRu: "Взрывные подтягивания" },
      { day: "Wed", focus: "Transition + high pull", focusRu: "Переход + высокая тяга" },
      { day: "Fri", focus: "Jump dips + core", focusRu: "Прыжковые брусья + кор" },
    ],
    requiredPlan: "pro",
  },
  {
    slug: "elite-planche",
    name: "ELITE Planche Road",
    nameRu: "ELITE Дорога к планше",
    tagline: "Elite-only 24-week straight-arm strength road.",
    taglineRu: "24 недели прямой руки — только ELITE.",
    difficulty: "Advanced",
    weeks: 24,
    sessionsPerWeek: 4,
    category: "Skill",
    description:
      "The full ELITE planche progression: planche leans, tuck and advanced tuck holds, straddle work, plus dedicated wrist and scapula prep.",
    descriptionRu:
      "Полная ELITE-прогрессия планша: наклоны, тук и продвинутый тук, работа в straddle, а также отдельная подготовка кистей и лопаток.",
    schedule: [
      { day: "Mon", focus: "Planche lean + presses", focusRu: "Наклон планша + жимы" },
      { day: "Tue", focus: "Tuck holds", focusRu: "Удержания тук" },
      { day: "Thu", focus: "Straddle work", focusRu: "Работа straddle" },
      { day: "Sat", focus: "Wrist + scapula prep", focusRu: "Кисти + лопатки" },
    ],
    requiredPlan: "elite",
  },
  {
    slug: "elite-total-athlete",
    name: "ELITE Total Athlete",
    nameRu: "ELITE Полный атлет",
    tagline: "Elite-only 16-week strength, skill and conditioning fusion.",
    taglineRu: "16 недель силы, скилла и кондиции — только ELITE.",
    difficulty: "Advanced",
    weeks: 16,
    sessionsPerWeek: 5,
    category: "Strength",
    description:
      "The most complete ELITE block on the platform: weighted strength, static skills, legs, conditioning circuits and structured recovery days.",
    descriptionRu:
      "Самый полный ELITE-блок на платформе: сила с весом, статические элементы, ноги, кондиционные круги и структурированные дни восстановления.",
    schedule: [
      { day: "Mon", focus: "Max strength pull", focusRu: "Максимальная тяга" },
      { day: "Tue", focus: "Static skills", focusRu: "Статические элементы" },
      { day: "Wed", focus: "Legs + posterior chain", focusRu: "Ноги + задняя цепь" },
      { day: "Fri", focus: "Max strength push", focusRu: "Максимальный жим" },
      { day: "Sun", focus: "Conditioning circuit", focusRu: "Кондиционный круг" },
    ],
    requiredPlan: "elite",
  },
];

/** Build week-by-week breakdown from a program's schedule, with simple progression notes. */
export function buildWeeks(program: Program): { week: number; phase: string; days: { day: string; focus: string; focusRu: string; sets: string; setsRu: string }[] }[] {
  const phases = ["Foundation", "Volume", "Intensity", "Peak", "Deload", "Test"];
  return Array.from({ length: program.weeks }).map((_, idx) => {
    const w = idx + 1;
    const ratio = w / program.weeks;
    const phase = ratio < 0.33 ? phases[0] : ratio < 0.66 ? phases[1] : ratio < 0.83 ? phases[2] : ratio < 0.95 ? phases[3] : w === program.weeks ? phases[5] : phases[4];
    const baseSets = 3 + Math.floor(ratio * 3);
    const reps = ratio < 0.33 ? "5–8 reps" : ratio < 0.66 ? "6–10 reps" : "8–12 reps";
    return {
      week: w,
      phase,
      days: program.schedule.map((d) => ({ day: d.day, focus: d.focus, focusRu: d.focusRu, sets: `${baseSets} × ${reps}`, setsRu: `${baseSets} × ${reps.replace("reps", "повт")}` })),
    };
  });
}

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
  cues: string[];
  mistakes: string[];
  videoUrl?: string;
  requiredPlan?: "starter" | "pro" | "elite";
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

const yt = (id: string) => `https://www.youtube.com/embed/${id}`;

// All exercises are FREE (starter). No paywall in the library.
export const exercises: Exercise[] = [
  { slug: "dead-hang", name: "Dead Hang", category: "Grip", difficulty: "Beginner", description: "Passive hang from the bar. Builds grip endurance and decompresses the spine.", muscles: ["Grip", "Forearms", "Shoulders"], cues: ["Full grip, thumb wrapped", "Shoulders engaged, ears away", "Breathe slow"], mistakes: ["Shrugging into the trapezius", "Holding breath"], videoUrl: yt("3HhP_OBlPRk"), requiredPlan: "starter" },
  { slug: "scapular-pull", name: "Scapular Pull", category: "Pull-ups", difficulty: "Beginner", description: "From a dead hang, retract and depress the scapula without bending the elbows.", muscles: ["Lats", "Lower traps"], cues: ["Arms locked", "Pull shoulder blades down + back", "Chest lifts ~5 cm"], mistakes: ["Bending the elbows", "Using momentum"], videoUrl: yt("FgYoc4O-cio"), requiredPlan: "starter" },
  { slug: "negative-pull-up", name: "Negative Pull-Up", category: "Pull-ups", difficulty: "Beginner", description: "Jump to the top position and lower yourself slowly under control.", muscles: ["Lats", "Biceps"], cues: ["3–5 s descent", "Chin starts above bar", "Finish full hang"], mistakes: ["Dropping fast at the bottom", "Loose core"], videoUrl: yt("V3Wc6Y3z3lY"), requiredPlan: "starter" },
  { slug: "band-pull-up", name: "Band-Assisted Pull-Up", category: "Pull-ups", difficulty: "Beginner", description: "Pull-up with a resistance band looped under your knees for assistance.", muscles: ["Lats", "Biceps"], cues: ["Tighten core before pulling", "Lead with elbows down"], mistakes: ["Letting the band do all the work", "Half-range reps"], requiredPlan: "starter" },
  { slug: "strict-pull-up", name: "Strict Pull-Up", category: "Pull-ups", difficulty: "Intermediate", description: "Full range, dead hang to chin-over-bar, no kipping.", muscles: ["Lats", "Biceps", "Forearms"], cues: ["Dead hang at bottom", "Chin clears bar", "Controlled descent"], mistakes: ["Kipping with hips", "Partial ROM"], videoUrl: yt("eGo4IYlbE5g"), requiredPlan: "starter" },
  { slug: "archer-pull-up", name: "Archer Pull-Up", category: "Pull-ups", difficulty: "Advanced", description: "Pull mostly with one arm while the other extends out along the bar.", muscles: ["Lats", "Biceps", "Core"], cues: ["Pull to one shoulder", "Keep the extended arm straight"], mistakes: ["Twisting torso", "Not finishing the rep"], requiredPlan: "starter" },
  { slug: "muscle-up", name: "Muscle-Up", category: "Pull-ups", difficulty: "Advanced", description: "Explosive pull through to a transition above the bar, ending in a dip position.", muscles: ["Lats", "Chest", "Triceps"], cues: ["Pull to lower chest", "Aggressive turnover", "Press to lockout"], mistakes: ["No false grip", "Chicken-wing transition"], videoUrl: yt("yuXdvHjOYS4"), requiredPlan: "starter" },
  { slug: "support-hold", name: "Support Hold", category: "Dips", difficulty: "Beginner", description: "Stable hold at the top of the dip position with locked-out arms.", muscles: ["Triceps", "Chest", "Shoulders"], cues: ["Arms locked", "Shoulders depressed", "Tight ribs"], mistakes: ["Shoulders up to ears", "Flared elbows"], requiredPlan: "starter" },
  { slug: "strict-dip", name: "Strict Dip", category: "Dips", difficulty: "Intermediate", description: "Full ROM parallel bar dip — shoulders below elbows at the bottom.", muscles: ["Triceps", "Chest", "Shoulders"], cues: ["Lean slightly forward for chest", "Vertical for triceps", "Lock out top"], mistakes: ["Half range", "Bouncing out of bottom"], videoUrl: yt("2z8JmcrW-As"), requiredPlan: "starter" },
  { slug: "weighted-dip", name: "Weighted Dip", category: "Dips", difficulty: "Advanced", description: "Strict dip with added weight via belt for maximum pressing strength.", muscles: ["Triceps", "Chest"], cues: ["Brace before descent", "Pause briefly at bottom"], mistakes: ["Loading too early", "Losing depth under weight"], requiredPlan: "starter" },
  { slug: "hollow-body-hold", name: "Hollow Body Hold", category: "Core", difficulty: "Beginner", description: "Lower back pinned, legs and shoulders off the floor. The foundation of every skill.", muscles: ["Core", "Hip flexors"], cues: ["Lumbar glued to floor", "Arms by ears", "Posterior tilt"], mistakes: ["Arching lower back", "Holding breath"], videoUrl: yt("LlDNef_Ztsc"), requiredPlan: "starter" },
  { slug: "l-sit", name: "L-Sit", category: "Core", difficulty: "Intermediate", description: "Support hold with legs extended straight out parallel to the floor.", muscles: ["Core", "Triceps", "Hip flexors"], cues: ["Depress shoulders", "Knees + toes locked", "Hips above hands"], mistakes: ["Bent knees", "Hips dropping"], requiredPlan: "starter" },
  { slug: "front-lever-tuck", name: "Tuck Front Lever", category: "Core", difficulty: "Intermediate", description: "Hanging straight-arm hold with knees tucked toward the chest, body horizontal.", muscles: ["Lats", "Core"], cues: ["Arms straight, lats engaged", "Back horizontal", "Posterior tilt"], mistakes: ["Bending elbows", "Vertical torso"], requiredPlan: "starter" },
  { slug: "front-lever", name: "Front Lever", category: "Core", difficulty: "Advanced", description: "Hanging hold with body fully horizontal, parallel to the ground.", muscles: ["Lats", "Core", "Shoulders"], cues: ["Full body line", "Lats pull body up", "Toes pointed"], mistakes: ["Sagging hips", "Bent arms"], videoUrl: yt("CJVwhxLs6kw"), requiredPlan: "starter" },
  { slug: "pistol-squat", name: "Pistol Squat", category: "Legs", difficulty: "Advanced", description: "Single-leg full-depth squat with the free leg extended forward.", muscles: ["Quads", "Glutes", "Core"], cues: ["Heel stays down", "Free leg straight", "Drive through midfoot"], mistakes: ["Knee caving in", "Falling backward"], videoUrl: yt("vq5-vdgJc0I"), requiredPlan: "starter" },
  { slug: "shrimp-squat", name: "Shrimp Squat", category: "Legs", difficulty: "Advanced", description: "Single-leg squat with the trailing knee touching down behind you.", muscles: ["Quads", "Glutes"], cues: ["Hold rear foot", "Vertical torso", "Light tap"], mistakes: ["Crashing down", "Losing balance forward"], requiredPlan: "starter" },
  { slug: "bulgarian-split", name: "Bulgarian Split Squat", category: "Legs", difficulty: "Intermediate", description: "Rear-foot elevated split squat for unilateral lower-body strength.", muscles: ["Quads", "Glutes"], cues: ["Front knee tracks toe", "Torso tall", "Drive through front heel"], mistakes: ["Front foot too close", "Knee collapsing"], requiredPlan: "starter" },
  { slug: "fingertip-hang", name: "Fingertip Hang", category: "Grip", difficulty: "Advanced", description: "Hang from the bar using only the fingertips for elite grip strength.", muscles: ["Forearms", "Grip"], cues: ["Even pressure across fingers", "Engage shoulders"], mistakes: ["Open hand collapsing", "Skin tearing — build up slowly"], requiredPlan: "starter" },
  { slug: "shoulder-dislocates", name: "Shoulder Dislocates", category: "Mobility", difficulty: "Beginner", description: "Pass-throughs with a band or stick to open the shoulder girdle.", muscles: ["Shoulders", "Thoracic spine"], cues: ["Slow + controlled", "Widen grip if tight"], mistakes: ["Forcing range", "Bent elbows"], requiredPlan: "starter" },
  { slug: "german-hang", name: "German Hang", category: "Mobility", difficulty: "Intermediate", description: "Skin-the-cat hold for shoulder mobility and stability.", muscles: ["Shoulders", "Lats"], cues: ["Tuck in slowly", "Breathe in the hold"], mistakes: ["Crashing through", "Not warming up shoulders"], requiredPlan: "starter" },
  { slug: "push-up", name: "Push-Up", category: "Strength", difficulty: "Beginner", description: "The foundational pressing movement — control, full ROM, tight core.", muscles: ["Chest", "Triceps", "Core"], cues: ["Body straight head to heel", "Elbows ~45°", "Full lockout"], mistakes: ["Sagging hips", "Flared elbows"], videoUrl: yt("IODxDxX7oi4"), requiredPlan: "starter" },
  { slug: "pseudo-planche-pushup", name: "Pseudo Planche Push-Up", category: "Strength", difficulty: "Intermediate", description: "Push-up with hands at waist level and shoulders leaned forward.", muscles: ["Chest", "Shoulders", "Core"], cues: ["Fingers point back", "Lean shoulders past hands"], mistakes: ["Hands too high", "Losing the lean"], requiredPlan: "starter" },
  { slug: "planche-lean", name: "Planche Lean", category: "Strength", difficulty: "Advanced", description: "Lean forward in plank to load the shoulders for planche progressions.", muscles: ["Shoulders", "Core"], cues: ["Protract shoulders", "Hollow body", "Lean until shoulders past wrists"], mistakes: ["Bending arms", "Anterior tilt"], requiredPlan: "starter" },
  { slug: "handstand-hold", name: "Handstand Hold", category: "Strength", difficulty: "Intermediate", description: "Free-standing or wall handstand for shoulder strength and balance.", muscles: ["Shoulders", "Core"], cues: ["Hands shoulder-width", "Push the floor away", "Stack hips over hands"], mistakes: ["Bananaback", "Looking at the floor"], videoUrl: yt("3Ed1gNV7p6w"), requiredPlan: "starter" },
];

/** Static goal ladder — persisted user progress lives on profiles.goal_progress. */
export type Goal = {
  slug: string;
  name: string;
  nameRu: string;
  stages: { title: string; titleRu: string }[];
};

export const GOALS: Goal[] = [
  {
    slug: "first-pull-up",
    name: "First Pull-Up",
    nameRu: "Первое подтягивание",
    stages: [
      { title: "Dead hang 30s", titleRu: "Вис 30 сек" },
      { title: "Scapular pulls 3×8", titleRu: "Скапулярные 3×8" },
      { title: "Negatives 5×3 (5s)", titleRu: "Негативы 5×3 (5с)" },
      { title: "Band-assisted 3×5", titleRu: "С резинкой 3×5" },
      { title: "First clean pull-up", titleRu: "Первое чистое подтягивание" },
    ],
  },
  {
    slug: "ten-pull-ups",
    name: "10 Pull-Ups",
    nameRu: "10 подтягиваний",
    stages: [
      { title: "3 clean reps", titleRu: "3 чистых повт" },
      { title: "5 clean reps", titleRu: "5 чистых повт" },
      { title: "7 reps + weighted 3×3", titleRu: "7 повт + с весом 3×3" },
      { title: "8 reps + pyramid ladder", titleRu: "8 повт + пирамида" },
      { title: "10 clean reps in a row", titleRu: "10 чистых повт подряд" },
    ],
  },
  {
    slug: "muscle-up",
    name: "Muscle-Up",
    nameRu: "Выход силой",
    stages: [
      { title: "10 strict pull-ups", titleRu: "10 строгих подтягиваний" },
      { title: "5 strict dips", titleRu: "5 строгих брусьев" },
      { title: "Explosive pull to chest", titleRu: "Взрывная тяга до груди" },
      { title: "Transition drills", titleRu: "Отработка перехода" },
      { title: "First clean muscle-up", titleRu: "Первый чистый выход силой" },
    ],
  },
  {
    slug: "front-lever",
    name: "Front Lever",
    nameRu: "Передний вис",
    stages: [
      { title: "Tuck front lever 10s", titleRu: "Группировка 10с" },
      { title: "Advanced tuck 10s", titleRu: "Продвинутая группировка 10с" },
      { title: "One-leg front lever 5s", titleRu: "Передний вис на одной ноге 5с" },
      { title: "Straddle front lever 5s", titleRu: "Передний вис ноги врозь 5с" },
      { title: "Full front lever 5s", titleRu: "Полный передний вис 5с" },
    ],
  },
];
