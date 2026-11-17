import type { FullLang as Lang } from "@/i18n/i18n";

export const TOTAL_DAYS = 30;
export type DayStatus = "done" | "recovery";
export type DayEntry = { day: number; status: DayStatus; activities: string; energy: number | null; notes: string };
export type C30State = { entries: Record<number, DayEntry>; reflections: Record<number, string> };

export const emptyState = (): C30State => ({ entries: {}, reflections: {} });

/** Recovery days count as real progress, same as training days. */
export function summarize(state: C30State) {
  const list = Object.values(state.entries).filter((e) => e.day >= 1 && e.day <= TOTAL_DAYS);
  const done = list.filter((e) => e.status === "done").length;
  const recovery = list.filter((e) => e.status === "recovery").length;
  const logged = done + recovery;
  return { done, recovery, logged, percent: Math.round((logged / TOTAL_DAYS) * 100) };
}

export const weekOf = (day: number) => Math.min(5, Math.ceil(day / 7));

export const LOCAL_KEY = "cali.challenge30";
export function loadLocal(): C30State {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return emptyState();
    const p = JSON.parse(raw);
    return { entries: p.entries ?? {}, reflections: p.reflections ?? {} };
  } catch {
    return emptyState();
  }
}
export function saveLocal(s: C30State) {
  if (typeof window !== "undefined") window.localStorage.setItem(LOCAL_KEY, JSON.stringify(s));
}
export function clearLocal() {
  if (typeof window !== "undefined") window.localStorage.removeItem(LOCAL_KEY);
}

type T = Record<string, string>;
const en: T = {
  eyebrow: "Free challenge",
  title: "Elite 30-Day Challenge",
  subtitle: "30 days of simple bodyweight habits. Train some days, recover on others. Both count.",
  start: "Start the challenge",
  pdfLink: "PDF tracker",
  howTitle: "How it works",
  how1: "Each day, mark it as a training day or a recovery day.",
  how2: "Write what you did, how much energy you had and a short note.",
  how3: "At the end of each week, take a minute to reflect.",
  safetyTitle: "Train safely",
  safety1: "You don't need to train hard every day. Recovery days are real progress.",
  safety2: "Don't exercise if you have a fever or feel unwell.",
  safety3: "Stop if you feel pain. Discomfort from effort is normal; sharp or joint pain is not.",
  safety4: "Pick the easier version whenever you need it.",
  movesTitle: "Movements",
  easier: "Easier",
  tip: "Technique",
  m_squat: "Squats", m_squat_e: "Squat to a chair or box", m_squat_t: "Knees track over toes, chest up, heels down.",
  m_push: "Push-ups", m_push_e: "Push-ups with hands on a wall or table", m_push_t: "Body in one straight line, elbows about 45° from the body.",
  m_pull: "Pulling", m_pull_e: "Rows under a sturdy table or dead hang on a bar", m_pull_t: "Pull your shoulder blades back and down first.",
  m_core: "Core", m_core_e: "Plank on your knees", m_core_t: "Keep breathing and don't let your lower back sag.",
  m_mob: "Mobility", m_mob_e: "Gentle range only, no forcing", m_mob_t: "Move slowly through hips, shoulders and spine for 5–10 minutes.",
  trackerTitle: "Your tracker",
  guestNote: "You're not signed in, so progress is saved only in this browser.",
  signIn: "Sign in to save it to your account",
  accountNote: "Progress is saved to your account.",
  loading: "Loading your progress…",
  loadError: "Couldn't load your progress. Try again.",
  saveError: "Couldn't save. Check your connection and try again.",
  retry: "Try again",
  saved: "Saved",
  emptyState: "No days logged yet. Pick day 1 to begin.",
  progress: "{n} of 30 days",
  trainingDays: "Training days",
  recoveryDays: "Recovery days",
  day: "Day {n}",
  status: "How was this day?",
  done: "Training",
  recovery: "Recovery",
  activities: "Activities",
  activitiesPh: "e.g. 3×10 squats, 3×5 wall push-ups, 10 min walk",
  energy: "Energy level",
  notes: "Notes",
  notesPh: "How did it feel?",
  save: "Save day",
  clearDay: "Clear day",
  pickStatus: "Choose training or recovery first.",
  reflectTitle: "Weekly reflection",
  week: "Week {n}",
  reflectPh: "What went well this week? What will you change next week?",
  saveReflection: "Save reflection",
  reset: "Reset challenge",
  resetTitle: "Reset the whole challenge?",
  resetBody: "This deletes all 30 days and your reflections. You can't undo this.",
  cancel: "Cancel",
  confirmReset: "Yes, reset",
  resetDone: "Challenge reset",
  // PDF product
  pdfEyebrow: "Coming soon",
  pdfTitle: "Elite 30-Day Challenge PDF tracker",
  pdfDesc: "A printable tracker for people who prefer paper. Mark each day, note your energy and write weekly reflections, away from the screen.",
  pdfIncludes: "What's included",
  pdfF1: "30-day tracker with training and recovery boxes",
  pdfF2: "Energy and notes space for every day",
  pdfF3: "Four weekly reflection pages",
  pdfF4: "Movement guide with easier alternatives and technique reminders",
  pdfF5: "Safety tips for training at home",
  pdfPrice: "$4.99",
  pdfBuy: "Buy PDF",
  pdfUnavailable: "Purchases aren't open yet. The free online tracker is available now.",
  pdfBack: "Use the free tracker",
};
const ru: T = {
  eyebrow: "Бесплатный челлендж",
  title: "Elite 30-Day Challenge",
  subtitle: "30 дней простых привычек с собственным весом. В одни дни тренируйся, в другие восстанавливайся — засчитывается и то и другое.",
  start: "Начать челлендж",
  pdfLink: "PDF-трекер",
  howTitle: "Как это работает",
  how1: "Каждый день отмечай: тренировка или восстановление.",
  how2: "Запиши, что сделал, сколько было энергии, и короткую заметку.",
  how3: "В конце недели удели минуту рефлексии.",
  safetyTitle: "Тренируйся безопасно",
  safety1: "Не нужно тренироваться тяжело каждый день. Дни восстановления — это тоже прогресс.",
  safety2: "Не тренируйся при температуре или плохом самочувствии.",
  safety3: "Остановись, если чувствуешь боль. Усталость от нагрузки — нормально, резкая боль или боль в суставах — нет.",
  safety4: "Выбирай облегчённый вариант, когда нужно.",
  movesTitle: "Упражнения",
  easier: "Проще",
  tip: "Техника",
  m_squat: "Приседания", m_squat_e: "Приседания на стул или ящик", m_squat_t: "Колени смотрят в сторону носков, грудь вверх, пятки на полу.",
  m_push: "Отжимания", m_push_e: "Отжимания от стены или стола", m_push_t: "Тело — одна прямая линия, локти примерно под 45° к корпусу.",
  m_pull: "Тяги", m_pull_e: "Тяга под крепким столом или вис на турнике", m_pull_t: "Сначала сведи и опусти лопатки.",
  m_core: "Кор", m_core_e: "Планка с колен", m_core_t: "Дыши и не проваливай поясницу.",
  m_mob: "Мобильность", m_mob_e: "Мягкая амплитуда, без усилия через боль", m_mob_t: "5–10 минут медленно двигай тазом, плечами и позвоночником.",
  trackerTitle: "Твой трекер",
  guestNote: "Ты не вошёл в аккаунт, поэтому прогресс сохраняется только в этом браузере.",
  signIn: "Войти, чтобы сохранить в аккаунте",
  accountNote: "Прогресс сохраняется в твоём аккаунте.",
  loading: "Загружаем твой прогресс…",
  loadError: "Не удалось загрузить прогресс. Попробуй ещё раз.",
  saveError: "Не удалось сохранить. Проверь соединение и попробуй снова.",
  retry: "Повторить",
  saved: "Сохранено",
  emptyState: "Пока ни одного дня. Выбери день 1, чтобы начать.",
  progress: "{n} из 30 дней",
  trainingDays: "Дни тренировок",
  recoveryDays: "Дни восстановления",
  day: "День {n}",
  status: "Каким был этот день?",
  done: "Тренировка",
  recovery: "Восстановление",
  activities: "Что делал",
  activitiesPh: "Например: 3×10 приседаний, 3×5 отжиманий от стены, 10 минут ходьбы",
  energy: "Уровень энергии",
  notes: "Заметки",
  notesPh: "Как ощущения?",
  save: "Сохранить день",
  clearDay: "Очистить день",
  pickStatus: "Сначала выбери: тренировка или восстановление.",
  reflectTitle: "Рефлексия недели",
  week: "Неделя {n}",
  reflectPh: "Что получилось на этой неделе? Что изменишь на следующей?",
  saveReflection: "Сохранить",
  reset: "Сбросить челлендж",
  resetTitle: "Сбросить весь челлендж?",
  resetBody: "Все 30 дней и рефлексии будут удалены. Это нельзя отменить.",
  cancel: "Отмена",
  confirmReset: "Да, сбросить",
  resetDone: "Челлендж сброшен",
  pdfEyebrow: "Скоро",
  pdfTitle: "PDF-трекер Elite 30-Day Challenge",
  pdfDesc: "Трекер для печати — для тех, кто любит бумагу. Отмечай дни, энергию и пиши рефлексию недели без экрана.",
  pdfIncludes: "Что внутри",
  pdfF1: "Трекер на 30 дней с отметками тренировки и восстановления",
  pdfF2: "Место для энергии и заметок на каждый день",
  pdfF3: "Четыре страницы рефлексии по неделям",
  pdfF4: "Гид по упражнениям с облегчёнными вариантами и подсказками по технике",
  pdfF5: "Советы по безопасным тренировкам дома",
  pdfPrice: "$4.99",
  pdfBuy: "Купить PDF",
  pdfUnavailable: "Покупки пока не открыты. Бесплатный онлайн-трекер уже доступен.",
  pdfBack: "Открыть бесплатный трекер",
};
const uz: T = {
  eyebrow: "Bepul chellenj",
  title: "Elite 30-Day Challenge",
  subtitle: "O‘z vazning bilan 30 kunlik oddiy odatlar. Ba’zi kunlari mashq qil, ba’zilarida dam ol — ikkalasi ham hisoblanadi.",
  start: "Chellenjni boshlash",
  pdfLink: "PDF-treker",
  howTitle: "Qanday ishlaydi",
  how1: "Har kuni belgilang: mashg‘ulot yoki tiklanish kuni.",
  how2: "Nima qilganingiz, energiya darajangiz va qisqa izohni yozing.",
  how3: "Har hafta oxirida bir daqiqa xulosa qiling.",
  safetyTitle: "Xavfsiz mashq qiling",
  safety1: "Har kuni og‘ir mashq qilish shart emas. Tiklanish kunlari ham haqiqiy natija.",
  safety2: "Isitmangiz bo‘lsa yoki o‘zingizni yomon his qilsangiz, mashq qilmang.",
  safety3: "Og‘riq sezsangiz, to‘xtang. Charchoq — normal holat, o‘tkir yoki bo‘g‘imdagi og‘riq esa yo‘q.",
  safety4: "Kerak bo‘lganda osonroq variantni tanlang.",
  movesTitle: "Mashqlar",
  easier: "Osonroq",
  tip: "Texnika",
  m_squat: "O‘tirib-turish", m_squat_e: "Stul yoki qutiga o‘tirib-turish", m_squat_t: "Tizzalar oyoq uchlari tomonga, ko‘krak tik, tovonlar yerda.",
  m_push: "Qo‘llarda ko‘tarilish", m_push_e: "Devor yoki stolga tayanib ko‘tarilish", m_push_t: "Tana bitta to‘g‘ri chiziq, tirsaklar tanaga taxminan 45°.",
  m_pull: "Tortilish", m_pull_e: "Mustahkam stol ostida tortilish yoki turnikda osilish", m_pull_t: "Avval kuraklarni orqaga va pastga tushiring.",
  m_core: "Kor", m_core_e: "Tizzalarda planka", m_core_t: "Nafas oling va bel pastga egilib ketmasin.",
  m_mob: "Harakatchanlik", m_mob_e: "Yumshoq amplituda, zo‘rlamasdan", m_mob_t: "5–10 daqiqa son, yelka va umurtqani sekin harakatlantiring.",
  trackerTitle: "Sizning trekeringiz",
  guestNote: "Siz tizimga kirmagansiz, shuning uchun natija faqat shu brauzerda saqlanadi.",
  signIn: "Akkauntda saqlash uchun kiring",
  accountNote: "Natijalar akkauntingizda saqlanadi.",
  loading: "Natijalaringiz yuklanmoqda…",
  loadError: "Natijalarni yuklab bo‘lmadi. Qayta urinib ko‘ring.",
  saveError: "Saqlab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.",
  retry: "Qayta urinish",
  saved: "Saqlandi",
  emptyState: "Hali birorta kun belgilanmagan. Boshlash uchun 1-kunni tanlang.",
  progress: "30 kundan {n} kun",
  trainingDays: "Mashg‘ulot kunlari",
  recoveryDays: "Tiklanish kunlari",
  day: "{n}-kun",
  status: "Bu kun qanday o‘tdi?",
  done: "Mashg‘ulot",
  recovery: "Tiklanish",
  activities: "Nima qildingiz",
  activitiesPh: "Masalan: 3×10 o‘tirib-turish, devorga tayanib 3×5, 10 daqiqa yurish",
  energy: "Energiya darajasi",
  notes: "Izohlar",
  notesPh: "O‘zingizni qanday his qildingiz?",
  save: "Kunni saqlash",
  clearDay: "Kunni tozalash",
  pickStatus: "Avval mashg‘ulot yoki tiklanishni tanlang.",
  reflectTitle: "Haftalik xulosa",
  week: "{n}-hafta",
  reflectPh: "Bu hafta nima yaxshi bo‘ldi? Keyingi haftada nimani o‘zgartirasiz?",
  saveReflection: "Saqlash",
  reset: "Chellenjni qayta boshlash",
  resetTitle: "Butun chellenj o‘chirilsinmi?",
  resetBody: "Barcha 30 kun va xulosalaringiz o‘chiriladi. Buni qaytarib bo‘lmaydi.",
  cancel: "Bekor qilish",
  confirmReset: "Ha, o‘chirish",
  resetDone: "Chellenj qayta boshlandi",
  pdfEyebrow: "Tez kunda",
  pdfTitle: "Elite 30-Day Challenge PDF-trekeri",
  pdfDesc: "Qog‘ozni yaxshi ko‘radiganlar uchun chop etiladigan treker. Kunlarni, energiyani belgilang va haftalik xulosalarni ekransiz yozing.",
  pdfIncludes: "Ichida nima bor",
  pdfF1: "Mashg‘ulot va tiklanish katakchalari bilan 30 kunlik treker",
  pdfF2: "Har kun uchun energiya va izoh joyi",
  pdfF3: "To‘rtta haftalik xulosa sahifasi",
  pdfF4: "Osonroq variantlar va texnika eslatmalari bilan mashqlar qo‘llanmasi",
  pdfF5: "Uyda xavfsiz mashq qilish bo‘yicha maslahatlar",
  pdfPrice: "$4.99",
  pdfBuy: "PDF sotib olish",
  pdfUnavailable: "Sotuvlar hali ochilmagan. Bepul onlayn treker hozir mavjud.",
  pdfBack: "Bepul trekerni ochish",
};
const DICT: Record<Lang, T> = { en, ru, uz };
export function c30t(lang: Lang, key: string, vars?: Record<string, string | number>) {
  let v = DICT[lang]?.[key] ?? en[key] ?? key;
  if (vars) for (const [k, val] of Object.entries(vars)) v = v.replace(`{${k}}`, String(val));
  return v;
}
export const MOVES = ["squat", "push", "pull", "core", "mob"] as const;
