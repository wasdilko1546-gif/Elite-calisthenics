export type Lvl = "b" | "i" | "a";
export type Step = { id: string; ru: string; en: string; tipRu: string; tipEn: string };
export type Skill = { id: string; ru: string; en: string; levels: Record<Lvl, Step[]> };

const s = (skill: string, lvl: Lvl, n: number, ru: string, en: string, tipRu: string, tipEn: string): Step => ({
  id: `${skill}-${lvl}${n}`, ru, en, tipRu, tipEn,
});

const mk = (id: string, ru: string, en: string, rows: [string, string, string, string][]): Skill => {
  const lv: Lvl[] = ["b", "i", "a"];
  const levels = { b: [], i: [], a: [] } as Record<Lvl, Step[]>;
  rows.forEach((r, i) => {
    const l = lv[Math.floor(i / 3)];
    levels[l].push(s(id, l, (i % 3) + 1, r[0], r[1], r[2], r[3]));
  });
  return { id, ru, en, levels };
};

export const SKILLS: Skill[] = [
  mk("muscle-up", "Выход силой", "Muscle-up", [
    ["Подтягивания 5×5", "Pull-ups 5×5", "Чистые подтягивания без рывков", "Strict pull-ups, no kipping"],
    ["Отжимания на брусьях 3×10", "Dips 3×10", "Плечи опускаются до уровня локтей", "Shoulders to elbow height"],
    ["Подтягивания к груди 3×5", "Chest-to-bar 3×5", "Тяни перекладину к груди", "Pull the bar to your chest"],
    ["Взрывные подтягивания 4×4", "Explosive pull-ups 4×4", "Максимальная скорость вверх", "Max speed upward"],
    ["Негативный выход 3×3", "Negative muscle-up 3×3", "Медленное опускание 5 секунд", "Slow 5-second lowering"],
    ["Прямые отжимания на перекладине 3×8", "Straight bar dips 3×8", "Корпус чуть впереди грифа", "Torso slightly ahead of the bar"],
    ["Выход с резинкой 3×3", "Banded muscle-up 3×3", "Резинка помогает пройти переход", "Band helps the transition"],
    ["Первый чистый выход", "First strict muscle-up", "Без маха ногами", "No leg swing"],
    ["Выход силой 3×3", "Muscle-up 3×3", "Стабильная техника каждого повтора", "Consistent form each rep"],
  ]),
  mk("planche", "Планш", "Planche", [
    ["Упор лёжа 3×30 с", "Plank 3×30s", "Прямая линия тела", "Straight body line"],
    ["Наклон в упоре (lean) 3×15 с", "Planche lean 3×15s", "Плечи впереди кистей", "Shoulders ahead of wrists"],
    ["Лягушка 3×10 с", "Frog stand 3×10s", "Колени на локтях", "Knees on elbows"],
    ["Группировка (tuck) 3×10 с", "Tuck planche 3×10s", "Таз на уровне плеч", "Hips at shoulder height"],
    ["Продвинутая группировка 3×8 с", "Advanced tuck 3×8s", "Спина ровная", "Flat back"],
    ["Отжимания в наклоне 3×6", "Pseudo planche push-ups 3×6", "Локти вдоль корпуса", "Elbows close to the body"],
    ["Ноги врозь (straddle) 3×5 с", "Straddle planche 3×5s", "Ноги широко, носки натянуты", "Wide legs, pointed toes"],
    ["Половина (half lay) 3×3 с", "Half lay 3×3s", "Одна нога согнута", "One leg bent"],
    ["Полный планш 3 с", "Full planche 3s", "Ноги вместе", "Legs together"],
  ]),
  mk("front-lever", "Передний вис", "Front Lever", [
    ["Активный вис 3×20 с", "Active hang 3×20s", "Лопатки вниз", "Shoulder blades down"],
    ["Подъём колен в висе 3×10", "Hanging knee raises 3×10", "Без раскачки", "No swinging"],
    ["Австралийские подтягивания 3×10", "Inverted rows 3×10", "Тело прямое", "Body straight"],
    ["Группировка 3×10 с", "Tuck lever 3×10s", "Спина параллельна полу", "Back parallel to floor"],
    ["Продвинутая группировка 3×8 с", "Advanced tuck 3×8s", "Спина ровная", "Flat back"],
    ["Одна нога 3×6 с", "One-leg lever 3×6s", "Прямая нога вытянута", "Extended leg straight"],
    ["Ноги врозь 3×5 с", "Straddle lever 3×5s", "Таз не проседает", "Hips do not sag"],
    ["Тяги в переднем висе 3×3", "Front lever rows 3×3", "Подтягивай к груди", "Row to the chest"],
    ["Полный передний вис 3 с", "Full front lever 3s", "Ноги вместе", "Legs together"],
  ]),
  mk("handstand", "Стойка на руках", "Handstand", [
    ["Упор у стены (лицом) 3×20 с", "Wall plank 3×20s", "Ноги на стене, руки прямые", "Feet on wall, arms straight"],
    ["Стойка у стены 3×30 с", "Chest-to-wall 3×30s", "Плечи над кистями", "Shoulders over wrists"],
    ["Выход в стойку и выход из неё", "Bail practice", "Учись безопасно выходить колесом", "Practice cartwheel bail"],
    ["Отрыв ног от стены 5×5 с", "Wall toe pulls 5×5s", "Баланс пальцами рук", "Balance with fingers"],
    ["Свободная стойка 10 с", "Freestanding 10s", "Корпус напряжён", "Body tight"],
    ["Свободная стойка 20 с", "Freestanding 20s", "Мелкие поправки кистями", "Micro-corrections with hands"],
    ["Свободная стойка 30 с", "Freestanding 30s", "Ровная линия", "Straight line"],
    ["Отжимания в стойке у стены 3×5", "Wall HSPU 3×5", "Голова в треугольнике с руками", "Head forms tripod with hands"],
    ["Свободная стойка 60 с", "Freestanding 60s", "Спокойное дыхание", "Calm breathing"],
  ]),
  mk("human-flag", "Флаг", "Human Flag", [
    ["Боковая планка 3×30 с", "Side plank 3×30s", "Таз не опускается", "Hips stay up"],
    ["Вис на одной руке 3×10 с", "One-arm hang 3×10s", "Активное плечо", "Active shoulder"],
    ["Вертикальный флаг 3×10 с", "Vertical flag 3×10s", "Руки прямые", "Arms straight"],
    ["Флаг в группировке 3×5 с", "Tuck flag 3×5s", "Колени к груди", "Knees to chest"],
    ["Флаг на одной ноге 3×5 с", "One-leg flag 3×5s", "Толкай нижней рукой", "Push with bottom arm"],
    ["Негатив флага 3×3", "Flag negatives 3×3", "Медленное опускание", "Slow lowering"],
    ["Флаг ноги врозь 3×3 с", "Straddle flag 3×3s", "Тело горизонтально", "Body horizontal"],
    ["Полный флаг 3 с", "Full flag 3s", "Ноги вместе", "Legs together"],
    ["Полный флаг 10 с", "Full flag 10s", "Без провисания", "No sagging"],
  ]),
  mk("back-lever", "Задний вис", "Back Lever", [
    ["Активный вис 3×20 с", "Active hang 3×20s", "Плечи вниз", "Shoulders down"],
    ["Скин-зе-кэт (частично) 3×3", "Partial skin the cat 3×3", "Двигайся медленно", "Move slowly"],
    ["Немецкий вис 3×10 с", "German hang 3×10s", "Только комфортная амплитуда", "Comfortable range only"],
    ["Группировка 3×10 с", "Tuck back lever 3×10s", "Таз на уровне плеч", "Hips at shoulder height"],
    ["Продвинутая группировка 3×8 с", "Advanced tuck 3×8s", "Спина ровная", "Flat back"],
    ["Одна нога 3×6 с", "One-leg 3×6s", "Нога вытянута", "Leg extended"],
    ["Ноги врозь 3×5 с", "Straddle 3×5s", "Ягодицы напряжены", "Glutes tight"],
    ["Полу-задний вис 3×3 с", "Half lay 3×3s", "Ровная линия", "Straight line"],
    ["Полный задний вис 3 с", "Full back lever 3s", "Ноги вместе", "Legs together"],
  ]),
  mk("l-sit", "Уголок", "L-sit", [
    ["Упор на брусьях 3×20 с", "Support hold 3×20s", "Плечи вниз", "Shoulders down"],
    ["Подъём колен в упоре 3×10", "Knee raises in support 3×10", "Медленно", "Slowly"],
    ["Уголок в группировке 3×10 с", "Tuck L-sit 3×10s", "Колени к груди", "Knees to chest"],
    ["Уголок на одной ноге 3×10 с", "One-leg L-sit 3×10s", "Чередуй ноги", "Alternate legs"],
    ["Уголок 10 с", "L-sit 10s", "Ноги параллельны полу", "Legs parallel to floor"],
    ["Уголок 20 с", "L-sit 20s", "Носки натянуты", "Pointed toes"],
    ["Уголок на полу 10 с", "Floor L-sit 10s", "Сильное давление в пол", "Push hard into floor"],
    ["Уголок 30 с", "L-sit 30s", "Колени прямые", "Straight knees"],
    ["Уголок 45 с", "L-sit 45s", "Спокойное дыхание", "Calm breathing"],
  ]),
  mk("v-sit", "V-уголок", "V-sit", [
    ["Уголок 20 с", "L-sit 20s", "Основа для V-уголка", "Foundation for V-sit"],
    ["Наклоны сидя (гибкость) 3×30 с", "Seated pike stretch 3×30s", "Без боли", "No pain"],
    ["Подъём ног в упоре 3×8", "Compression lifts 3×8", "Тяни ноги к лицу", "Pull legs toward face"],
    ["Высокий уголок 10 с", "High L-sit 10s", "Ноги выше параллели", "Legs above parallel"],
    ["V-уголок 45° 5 с", "45° V-sit 5s", "Плечи впереди", "Shoulders forward"],
    ["V-уголок 45° 10 с", "45° V-sit 10s", "Руки прямые", "Arms straight"],
    ["V-уголок 60° 5 с", "60° V-sit 5s", "Таз выше", "Hips higher"],
    ["V-уголок 75° 5 с", "75° V-sit 5s", "Плотная компрессия", "Tight compression"],
    ["Полный V-уголок 5 с", "Full V-sit 5s", "Ноги почти вертикальны", "Legs near vertical"],
  ]),
];

export const STEP_XP: Record<Lvl, number> = { b: 40, i: 80, a: 150 };

export type Daily = { id: string; ru: string; en: string; easy: [string, string]; medium: [string, string]; hard: [string, string]; recovery: [string, string] };
export const DAILY: Daily[] = [
  { id: "pullups", ru: "Подтягивания", en: "Pull-ups", easy: ["3×3 подтягивания или австралийские", "3×3 pull-ups or rows"], medium: ["5×5 подтягиваний", "5×5 pull-ups"], hard: ["40 подтягиваний за тренировку", "40 pull-ups total"], recovery: ["3×20 с активного виса", "3×20s active hang"] },
  { id: "pushups", ru: "Отжимания", en: "Push-ups", easy: ["3×8 отжиманий с колен", "3×8 knee push-ups"], medium: ["4×12 отжиманий", "4×12 push-ups"], hard: ["100 отжиманий за тренировку", "100 push-ups total"], recovery: ["2×10 отжиманий от стены", "2×10 wall push-ups"] },
  { id: "core", ru: "Пресс", en: "Core", easy: ["3×20 с планки", "3×20s plank"], medium: ["3×15 подъёмов коленей в висе", "3×15 hanging knee raises"], hard: ["3×10 подъёмов прямых ног", "3×10 toes-to-bar"], recovery: ["Дыхание животом 3 минуты", "3 min belly breathing"] },
  { id: "skill", ru: "Навык", en: "Skill", easy: ["10 минут практики любого навыка", "10 min any skill"], medium: ["15 минут стойки у стены", "15 min wall handstand"], hard: ["20 минут работы над навыком", "20 min skill work"], recovery: ["5 минут лёгкой техники", "5 min easy technique"] },
  { id: "mobility", ru: "Мобильность", en: "Mobility", easy: ["5 минут растяжки плеч", "5 min shoulder mobility"], medium: ["10 минут растяжки всего тела", "10 min full-body mobility"], hard: ["15 минут мобильности + наклоны", "15 min mobility + pike"], recovery: ["10 минут спокойной растяжки", "10 min gentle stretching"] },
  { id: "legs", ru: "Ноги", en: "Legs", easy: ["3×15 приседаний", "3×15 squats"], medium: ["3×10 выпадов на ногу", "3×10 lunges per leg"], hard: ["3×5 пистолетов с опорой", "3×5 assisted pistols"], recovery: ["15 минут ходьбы", "15 min walk"] },
  { id: "dips", ru: "Брусья", en: "Dips", easy: ["3×20 с упора на брусьях", "3×20s support hold"], medium: ["4×8 отжиманий на брусьях", "4×8 dips"], hard: ["50 отжиманий на брусьях", "50 dips total"], recovery: ["2×10 отжиманий от скамьи", "2×10 bench dips"] },
  { id: "hollow", ru: "Лодочка", en: "Hollow body", easy: ["3×15 с лодочки с согнутыми ногами", "3×15s tuck hollow"], medium: ["3×30 с лодочки", "3×30s hollow hold"], hard: ["3×45 с лодочки", "3×45s hollow hold"], recovery: ["3×20 с мёртвого жука", "3×20s dead bug"] },
  { id: "handstand", ru: "Стойка", en: "Handstand", easy: ["3×15 с упора ногами на стене", "3×15s wall plank"], medium: ["3×30 с стойки у стены", "3×30s wall handstand"], hard: ["10 попыток свободной стойки", "10 freestanding attempts"], recovery: ["Растяжка кистей 5 минут", "5 min wrist prep"] },
  { id: "recovery", ru: "Восстановление", en: "Recovery", easy: ["20 минут прогулки", "20 min walk"], medium: ["Мобильность 15 минут", "15 min mobility"], hard: ["Лёгкая техника 20 минут", "20 min easy technique"], recovery: ["Полный отдых и сон", "Full rest and sleep"] },
];
export const DAILY_XP = { easy: 30, medium: 50, hard: 70, recovery: 30 } as const;
export type Difficulty = keyof typeof DAILY_XP;

/** Mirrors SQL: ids[1 + ((CURRENT_DATE - 2026-01-01) % 10)] using UTC date. */
export function dailyFor(date: Date): Daily {
  const base = Date.UTC(2026, 0, 1);
  const d = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const days = Math.floor((d - base) / 86400000);
  return DAILY[((days % 10) + 10) % 10];
}

export const RANKS = [
  { ru: "Новичок", en: "Beginner", min: 0 },
  { ru: "Rookie", en: "Rookie", min: 300 },
  { ru: "Атлет", en: "Athlete", min: 1000 },
  { ru: "Продвинутый", en: "Advanced", min: 2500 },
  { ru: "Элита", en: "Elite", min: 5000 },
  { ru: "Мастер", en: "Master", min: 10000 },
  { ru: "Легенда", en: "Legend", min: 20000 },
];
RANKS[1].ru = "Рекрут";

export function rankFor(xp: number) {
  let i = 0;
  RANKS.forEach((r, idx) => { if (xp >= r.min) i = idx; });
  const next = RANKS[i + 1];
  const pct = next ? Math.round(((xp - RANKS[i].min) / (next.min - RANKS[i].min)) * 100) : 100;
  return { index: i, rank: RANKS[i], next, pct, toNext: next ? next.min - xp : 0 };
}
