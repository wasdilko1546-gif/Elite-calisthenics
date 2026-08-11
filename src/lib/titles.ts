/** Athlete titles derived from the Calists balance (client-side presentation only). */

export type Title = {
  id: string;
  en: string;
  ru: string;
  min: number;
  /** tailwind classes for the badge */
  className: string;
};

export const TITLES: Title[] = [
  { id: "rookie", en: "Rookie", ru: "Новичок", min: 0, className: "border-border text-muted-foreground" },
  { id: "novice", en: "Bar Novice", ru: "Ученик турника", min: 500, className: "border-sky-400/40 text-sky-300" },
  { id: "athlete", en: "Bar Athlete", ru: "Атлет турника", min: 2_500, className: "border-indigo-400/40 text-indigo-300" },
  { id: "warrior", en: "Bar Warrior", ru: "Воин турника", min: 10_000, className: "border-emerald-300/40 text-emerald-300" },
  { id: "master", en: "Bar Master", ru: "Мастер турника", min: 50_000, className: "border-amber-300/40 text-amber-300" },
  { id: "legend", en: "Bar Legend", ru: "Легенда турника", min: 200_000, className: "border-fuchsia-400/40 text-fuchsia-300" },
  { id: "immortal", en: "Immortal", ru: "Бессмертный", min: 1_000_000, className: "border-primary/60 text-primary" },
];

export function titleFor(calists: number): Title {
  let current = TITLES[0];
  for (const t of TITLES) if (calists >= t.min) current = t;
  return current;
}

export function nextTitle(calists: number): Title | null {
  return TITLES.find((t) => t.min > calists) ?? null;
}

export function titleName(t: Title, lang: string) {
  return lang === "ru" ? t.ru : t.en;
}

/* ---------- Strength titles (earned by real performance) ---------- */

export type StrengthTitle = {
  id: string;
  en: string;
  ru: string;
  /** requirement in reps (or seconds for holds) in a single set */
  target: number;
  unitEn: string;
  unitRu: string;
  requirementEn: string;
  requirementRu: string;
  className: string;
  match: (slug: string) => boolean;
};

export const STRENGTH_TITLES: StrengthTitle[] = [
  {
    id: "bar-master",
    en: "Bar Master",
    ru: "Мастер турника",
    target: 25,
    unitEn: "reps",
    unitRu: "повт.",
    requirementEn: "25+ pull-ups in one set",
    requirementRu: "Подтягивания 25+ раз за подход",
    className: "border-amber-300/50 text-amber-300",
    match: (s) => s.includes("pull-up") && s !== "one-arm-pull-up",
  },
  {
    id: "steel-chest",
    en: "Steel Chest",
    ru: "Стальная грудь",
    target: 50,
    unitEn: "reps",
    unitRu: "повт.",
    requirementEn: "50+ push-ups in one set",
    requirementRu: "Отжимания 50+ раз за подход",
    className: "border-rose-300/50 text-rose-300",
    match: (s) => s.includes("push-up") && !s.includes("pull"),
  },
  {
    id: "dip-king",
    en: "King of the Bars",
    ru: "Король брусьев",
    target: 30,
    unitEn: "reps",
    unitRu: "повт.",
    requirementEn: "30+ dips in one set",
    requirementRu: "Отжимания на брусьях 30+ раз",
    className: "border-sky-300/50 text-sky-300",
    match: (s) => s.includes("dip") || s === "support-hold",
  },
  {
    id: "iron-legs",
    en: "Unbreakable Legs",
    ru: "Несокрушимые ноги",
    target: 100,
    unitEn: "reps",
    unitRu: "повт.",
    requirementEn: "100+ squats in one set",
    requirementRu: "Приседания 100+ раз",
    className: "border-emerald-300/50 text-emerald-300",
    match: (s) => s.includes("squat") || s === "bulgarian-split",
  },
  {
    id: "iron-core",
    en: "Iron Core",
    ru: "Железный корпус",
    target: 180,
    unitEn: "sec",
    unitRu: "сек",
    requirementEn: "3+ minute plank / hollow hold",
    requirementRu: "Планка 3+ минуты",
    className: "border-indigo-300/50 text-indigo-300",
    match: (s) => s === "hollow-body-hold" || s === "l-sit" || s.includes("plank") || s.includes("lever"),
  },
  {
    id: "bar-overlord",
    en: "Bar Overlord",
    ru: "Повелитель турника",
    target: 10,
    unitEn: "reps",
    unitRu: "повт.",
    requirementEn: "10+ muscle-ups in one set",
    requirementRu: "Muscle-up 10+ раз",
    className: "border-fuchsia-400/50 text-fuchsia-300",
    match: (s) => s === "muscle-up",
  },
];

export type StrengthProgress = { title: StrengthTitle; best: number; earned: boolean };

/** Best single-set value per strength title, computed from logged sets. */
export function strengthProgress(
  sets: { exercise_slug: string; reps: number }[],
): StrengthProgress[] {
  return STRENGTH_TITLES.map((title) => {
    const best = sets.reduce(
      (max, s) => (title.match(s.exercise_slug) ? Math.max(max, s.reps ?? 0) : max),
      0,
    );
    return { title, best, earned: best >= title.target };
  });
}

export function strengthTitleName(t: StrengthTitle, lang: string) {
  return lang === "ru" ? t.ru : t.en;
}

export function strengthRequirement(t: StrengthTitle, lang: string) {
  return lang === "ru" ? t.requirementRu : t.requirementEn;
}

/** Deterministic thousands formatting (SSR-safe, no locale differences). */
export function fmtNum(n: number) {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/* ---------- Strength titles from self-reported profile maxes ---------- */

export type ProfileMaxes = {
  max_pullups?: number | null;
  max_dips?: number | null;
  max_pushups?: number | null;
};

/** Titles a public profile can prove with its declared maxes (pull-ups / dips / push-ups). */
export function strengthFromProfile(p: ProfileMaxes): StrengthProgress[] {
  const byId: Record<string, number> = {
    "bar-master": p.max_pullups ?? 0,
    "dip-king": p.max_dips ?? 0,
    "steel-chest": p.max_pushups ?? 0,
  };
  return STRENGTH_TITLES.filter((t) => t.id in byId).map((title) => {
    const best = byId[title.id] ?? 0;
    return { title, best, earned: best >= title.target };
  });
}
