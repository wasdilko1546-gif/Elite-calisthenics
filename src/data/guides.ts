export type Guide = {
  slug: string;
  title: string;
  titleRu: string;
  intro: string;
  introRu: string;
  videoId: string;
  program: { week: number; focus: string; focusRu: string }[];
  tips: string[];
  tipsRu: string[];
};

export const GUIDES: Guide[] = [
  {
    slug: "pull-up-from-zero",
    title: "How to Learn Pull-Ups From Zero",
    titleRu: "Как научиться подтягиваться с нуля",
    intro:
      "You don't need a gym — just a bar and 3 sessions per week. Focus on scapular strength, negatives and band-assisted reps. In 6–10 weeks most beginners reach their first strict pull-up.",
    introRu:
      "Нужен только турник и 3 тренировки в неделю. Работай над лопатками, негативами и подтягиваниями с резинкой — за 6–10 недель большинство новичков делают первое чистое подтягивание.",
    videoId: "8ZDp9jSZ57Y",
    program: [
      { week: 1, focus: "Dead hang 3×20s, scapular pulls 3×5", focusRu: "Вис 3×20с, скапулярные 3×5" },
      { week: 2, focus: "Dead hang 3×30s, scapular pulls 3×8", focusRu: "Вис 3×30с, скапулярные 3×8" },
      { week: 3, focus: "Negatives 4×3 (5s)", focusRu: "Негативы 4×3 (5с)" },
      { week: 4, focus: "Negatives 5×3 + band pulls 3×5", focusRu: "Негативы 5×3 + с резинкой 3×5" },
      { week: 5, focus: "Band pulls 4×6, negatives 3×3 (8s)", focusRu: "С резинкой 4×6, негативы 3×3 (8с)" },
      { week: 6, focus: "Attempt first strict pull-up + band 3×8", focusRu: "Проба первого подтягивания + с резинкой 3×8" },
    ],
    tips: [
      "Train 3× per week, never on consecutive days.",
      "Warm up shoulders + wrists 5 min before every session.",
      "Keep body tight, no swinging.",
      "Eat enough protein (1.6 g / kg of bodyweight).",
    ],
    tipsRu: [
      "Тренируйся 3 раза в неделю, не подряд.",
      "5 минут разминки плеч и запястий перед каждой сессией.",
      "Держи тело жёстко, без раскачки.",
      "Ешь достаточно белка (1.6 г / кг веса).",
    ],
  },
  {
    slug: "muscle-up-program",
    title: "How to Do a Muscle-Up: Full Program",
    titleRu: "Как сделать выход силой: программа",
    intro:
      "The muscle-up requires 10+ strict pull-ups and 5+ strict dips as a base. Then you build explosive pulling power and the transition. Expect 8–12 weeks once the base is met.",
    introRu:
      "Для выхода силой нужна база: 10+ строгих подтягиваний и 5+ строгих брусьев. Дальше — взрывная тяга и переход. При наличии базы: 8–12 недель.",
    videoId: "yuXdvHjOYS4",
    program: [
      { week: 1, focus: "Explosive pull-ups 5×3, straight bar dips 4×5", focusRu: "Взрывные подтягивания 5×3, отжимания на прямом турнике 4×5" },
      { week: 2, focus: "Chest-to-bar pulls 5×3, transition negatives 3×3", focusRu: "Подтягивания до груди 5×3, негативы перехода 3×3" },
      { week: 3, focus: "Band-assisted muscle-ups 4×3, dips 4×8", focusRu: "Выход силой с резинкой 4×3, брусья 4×8" },
      { week: 4, focus: "High pulls 5×3, transition drills 4×3", focusRu: "Высокие тяги 5×3, отработка перехода 4×3" },
      { week: 5, focus: "First muscle-up attempts + volume base", focusRu: "Первые попытки выхода + объёмная база" },
      { week: 6, focus: "Consolidate reps 3–5 per session", focusRu: "Закрепление 3–5 повторений за сессию" },
    ],
    tips: [
      "False grip is optional on the bar but helps massively.",
      "Pull toward your lower chest, not your chin.",
      "Aggressive turnover at the top — commit fully.",
      "Video every attempt to fix technique.",
    ],
    tipsRu: [
      "False grip не обязателен, но сильно помогает.",
      "Тяни к низу груди, не к подбородку.",
      "Агрессивный переход наверху — делай решительно.",
      "Снимай каждую попытку на видео для разбора техники.",
    ],
  },
  {
    slug: "bar-training-for-teens",
    title: "Bar Training for Teenagers",
    titleRu: "Тренировка на турнике для подростков",
    intro:
      "Bodyweight training is safe and effective for teens. Focus on technique over volume, prioritise recovery and sleep 8–10 hours. Avoid heavy weighted work until growth plates close.",
    introRu:
      "Работа с собственным весом безопасна и эффективна для подростков. Техника важнее объёма, спи 8–10 ч, восстанавливайся. С тяжёлым весом не спеши до закрытия зон роста.",
    videoId: "eGo4IYlbE5g",
    program: [
      { week: 1, focus: "3 sessions: pull-ups 3×max, push-ups 3×10, plank 3×30s", focusRu: "3 тренировки: подтягивания 3×макс, отжимания 3×10, планка 3×30с" },
      { week: 2, focus: "Add dips 3×5 and hollow holds 3×20s", focusRu: "Добавь брусья 3×5 и hollow 3×20с" },
      { week: 3, focus: "Increase pull-up sets, add pistol squat progressions", focusRu: "Больше подходов подтягиваний, прогрессии пистолета" },
      { week: 4, focus: "Introduce L-sit tuck 3×15s", focusRu: "Добавь L-sit группировка 3×15с" },
    ],
    tips: [
      "Warm up thoroughly — 10 minutes minimum.",
      "Sleep 8–10 hours a night for full recovery.",
      "Eat protein at every meal.",
      "Focus on form; volume comes later.",
    ],
    tipsRu: [
      "Хорошая разминка — минимум 10 минут.",
      "Спи 8–10 часов для полного восстановления.",
      "Белок в каждый приём пищи.",
      "Форма важнее объёма — объём придёт со временем.",
    ],
  },
  {
    slug: "grip-strength",
    title: "How to Build Grip Strength for Pull-Ups",
    titleRu: "Как укрепить хват для подтягиваний",
    intro:
      "A weak grip caps every pull-up progression. Add 2 short grip sessions per week: dead hangs, towel hangs, and farmer carries. Expect noticeable gains in 3–4 weeks.",
    introRu:
      "Слабый хват тормозит любую прогрессию. Добавь 2 короткие сессии в неделю: висы, вис на полотенце, прогулка фермера. Ощутимый прирост через 3–4 недели.",
    videoId: "3HhP_OBlPRk",
    program: [
      { week: 1, focus: "Dead hang 3×30s, towel hang 3×15s", focusRu: "Вис 3×30с, вис на полотенце 3×15с" },
      { week: 2, focus: "Dead hang 3×45s, farmer carry 3×30s", focusRu: "Вис 3×45с, прогулка фермера 3×30с" },
      { week: 3, focus: "Dead hang 3×60s, one-arm assisted 3×10s", focusRu: "Вис 3×60с, вис на одной руке с помощью 3×10с" },
      { week: 4, focus: "Weighted hang 3×20s + fingertip hang 3×10s", focusRu: "Вис с весом 3×20с + вис на пальцах 3×10с" },
    ],
    tips: [
      "Chalk helps a lot on sweaty hands.",
      "Rotate grips: overhand, underhand, mixed.",
      "Don't train grip to failure daily — recovery matters.",
    ],
    tipsRu: [
      "Магнезия сильно помогает при потных руках.",
      "Меняй хват: прямой, обратный, смешанный.",
      "Не тренируй хват до отказа каждый день — восстановление важно.",
    ],
  },
  {
    slug: "front-lever-beginners",
    title: "Front Lever Exercises for Beginners",
    titleRu: "Упражнения для Front Lever для начинающих",
    intro:
      "Front lever is a long journey — expect 6–12+ months for a full hold. Start with tuck holds, scapular strength and hollow body. Consistency beats intensity here.",
    introRu:
      "Front Lever — длинный путь: 6–12+ месяцев до полного удержания. Начинай с группировки, силы лопаток и hollow. Регулярность важнее интенсивности.",
    videoId: "CJVwhxLs6kw",
    program: [
      { week: 1, focus: "Tuck front lever 4×5s, hollow body 3×20s", focusRu: "Группировка FL 4×5с, hollow 3×20с" },
      { week: 2, focus: "Tuck front lever 4×10s, scapular pulls 3×8", focusRu: "Группировка FL 4×10с, скапулярные 3×8" },
      { week: 3, focus: "Advanced tuck 4×5s, hollow 3×30s", focusRu: "Продвинутая группировка 4×5с, hollow 3×30с" },
      { week: 4, focus: "Advanced tuck 4×10s + tuck raises 3×5", focusRu: "Продвинутая группировка 4×10с + подъёмы 3×5" },
      { week: 5, focus: "One-leg front lever 4×5s", focusRu: "Одноногий FL 4×5с" },
      { week: 6, focus: "Straddle attempts + tuck negatives", focusRu: "Попытки straddle + негативы из группировки" },
    ],
    tips: [
      "Straight arms always — bent arms don't build the skill.",
      "Posterior pelvic tilt keeps the body horizontal.",
      "Train the front lever 2–3× per week, never on fatigue.",
    ],
    tipsRu: [
      "Всегда прямые руки — согнутые не строят навык.",
      "Наклон таза назад держит корпус горизонтально.",
      "Тренируй FL 2–3 раза в неделю, не на усталости.",
    ],
  },
];
