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
