import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "ru";
/** Uzbek is supported by selected features; elsewhere the site falls back to English. */
export type FullLang = Lang | "uz";

type Dict = Record<string, string>;
type Dictionaries = Record<Lang, Dict>;

const dictionaries: Dictionaries = {
  en: {
    // Navbar
    "nav.programs": "Programs",
    "nav.exercises": "Exercises",
    "nav.dashboard": "Dashboard",
    "nav.leaderboard": "Leaderboard",
    "nav.recovery": "Recovery",
    "nav.coach": "AI Coach",
    "nav.records": "Records",
    "nav.menu": "Menu",
    "nav.pricing": "Pricing",
    "nav.signin": "Sign in",
    "nav.cta": "Start training",
    "nav.signout": "Sign out",
    "nav.lang": "RU",

    // Hero
    "hero.badge": "Beta access · adaptive training",
    "hero.title1": "Train the body",
    "hero.title2": "you were built for.",
    "hero.subtitle":
      "Discover your calisthenics level, get the right training path and track your progress.",
    "hero.cta1": "DISCOVER YOUR LEVEL",
    "hero.cta2": "VIEW WORKOUTS",
    "hero.stat1": "Beta access",
    "hero.stat2": "BETA ACCESS",
    "hero.stat3": "Progress at your pace",
    "hero.stat4": "Structured training",
    "hero.betaLead": "Become one of the first Elite Calisthenics athletes.",
    "hero.live": "Live session",
    "hero.liveSet": "Pull-ups · Set 3 of 5",
    "hero.weekly": "Weekly volume",

    // Programs section
    "programs.eyebrow": "Training Programs",
    "programs.title1": "From your first rep",
    "programs.title2": "to the front lever.",
    "programs.subtitle":
      "Structured progressions designed by elite calisthenics coaches. Pick your level — we'll adapt the program to your weekly performance.",
    "programs.weeks.beg": "6–8 weeks",
    "programs.weeks.int": "10–12 weeks",
    "programs.weeks.adv": "12–24 weeks",
    "programs.level.beg": "Beginner",
    "programs.level.int": "Intermediate",
    "programs.level.adv": "Advanced",
    "programs.explore": "Explore programs",
    "programs.beg.1": "First Pull-up",
    "programs.beg.2": "First Dip",
    "programs.beg.3": "Strength Foundation",
    "programs.int.1": "10 Pull-ups",
    "programs.int.2": "20 Dips",
    "programs.int.3": "Muscle Growth",
    "programs.adv.1": "Muscle-Up",
    "programs.adv.2": "Front Lever",
    "programs.adv.3": "One Arm Pull-Up",

    // Features
    "features.eyebrow": "The Platform",
    "features.title1": "Everything you need",
    "features.title2": "on the bar and off it.",
    "features.lead":
      "Six pillars, one product. Built with athletes who train at the highest level of bodyweight strength.",
    "features.ai.t": "AI Coach",
    "features.ai.d":
      "Adaptive programming that reads your performance and recovery — and reprograms tomorrow's session in seconds.",
    "features.an.t": "Deep analytics",
    "features.an.d":
      "Volume, intensity, streaks and personal records — visualized weekly so progress is impossible to ignore.",
    "features.tr.t": "Rep-by-rep tracker",
    "features.tr.d":
      "Log sets, reps, rest and tempo in under five seconds. Built one-handed, designed for the bar.",
    "features.cal.t": "Training calendar",
    "features.cal.d":
      "Plan, schedule and protect your streak with a calendar built around recovery, not guilt.",
    "features.xp.t": "Achievements & XP",
    "features.xp.d":
      "Level up through every milestone — from your first clean pull-up to a strict muscle-up.",
    "features.lb.t": "Global leaderboards",
    "features.lb.d":
      "Compete in weekly challenges and climb the global ranks. Train with the best in the world.",

    // Pricing
    "price.eyebrow": "Pricing",
    "price.title": "One plan per ambition.",
    "price.lead": "Start free. Upgrade when you're ready to be coached.",
    "price.popular": "Most popular",
    "price.starter": "Starter",
    "price.pro": "Pro",
    "price.elite": "Elite",
    "price.free": "Free",
    "price.forever": "forever",
    "price.month": "/ month",
    "price.starter.d": "Get on the bar. Forever free essentials.",
    "price.pro.d": "The full athlete experience.",
    "price.elite.d": "1:1 coaching, built around you.",
    "price.cta.starter": "Start free",
    "price.cta.pro": "Start 7-day trial",
    "price.cta.elite": "Apply for Elite",
    "price.f.starter.1": "Exercise library",
    "price.f.starter.2": "Workout tracker",
    "price.f.starter.3": "Training calendar & streaks",
    "price.f.starter.4": "Global leaderboards",
    "price.f.starter.5": "Seasons & achievements",
    "price.f.pro.1": "All training programs",
    "price.f.pro.2": "AI Coach chat (adaptive)",
    "price.f.pro.3": "Full exercise library (200+)",
    "price.f.pro.4": "Advanced analytics & personal records",
    "price.f.pro.5": "Priority support",
    "price.f.pro.6": "7-day free trial",
    "price.f.elite.1": "Everything in Pro",
    "price.f.elite.2": "Recovery tracking (sleep, fatigue)",
    "price.f.elite.3": "Nutrition plan & macros",
    "price.f.elite.4": "1-on-1 coach in Telegram",
    "price.f.elite.5": "Personalized periodization",

    // FAQ
    "faq.eyebrow": "FAQ",
    "faq.title": "Questions, answered.",
    "faq.q1": "Do I need a gym to use Elite Calisthenics?",
    "faq.a1":
      "No. A pull-up bar and a set of parallel bars are enough for every program — from your first pull-up to the front lever. Outdoor parks work perfectly.",
    "faq.q2": "I can't do a single pull-up yet. Is this for me?",
    "faq.a2":
      "Yes. Master your first pull-up step by step and progress at your own pace with structured training. The AI Coach adjusts intensity to your weekly performance.",
    "faq.q3": "How is this different from a generic fitness app?",
    "faq.a3":
      "Elite Calisthenics is built specifically for bodyweight strength on bars. Every program, exercise and progression is designed by elite calisthenics coaches — not repurposed gym content.",
    "faq.q4": "Are payments refundable?",
    "faq.a4":
      "No. Subscription payments are final — there are no refunds, and a paid plan cannot be cancelled with a refund or transferred. There are no hidden fees and no auto-renewal: when the paid period ends you simply return to the free Starter plan. The 7-day trial requires no card.",
    "faq.q5": "Does it work offline?",
    "faq.a5":
      "Workouts cache locally so you can train without signal. Everything syncs to your dashboard the moment you're back online.",
    "faq.q6": "What are Calists?",
    "faq.a6":
      "Calists are our in-app currency. You earn them every workout (1 rep = 1 Calist, minimum 10 per session) and from season rewards. Spend them to unlock Pro or Elite — 1000 Calists = 30 days of Pro, 3000 = 30 days of Elite.",
    "faq.q7": "How do Seasons work?",
    "faq.a7":
      "Seasons are time-limited challenges. Every rep you log adds 1 point to your season progress. Hit the goal before the season ends and claim bonus Calists. New seasons drop every quarter.",
    "faq.q8": "What does recovery tracking do?",
    "faq.a8":
      "Log your sleep, nutrition, wellbeing and muscle fatigue daily. The AI Coach uses these signals to dial intensity up or down — so you train hard when you're recovered and back off when you're not.",


    // CTA
    "cta.title1": "Master your first pull-up",
    "cta.title2": "step by step.",
    "cta.lead":
      "Join the early-access athletes training smarter on the bar. Free to start. Paid plans are non-refundable.",
    "cta.btn1": "Start free",
    "cta.btn2": "See pricing",

    // Footer
    "footer.tagline":
      "The elite training platform for athletes who build strength on bars. Train smarter. Pull higher. Hold longer.",
    "footer.col.product": "Product",
    "footer.col.company": "Company",
    "footer.col.resources": "Resources",
    "footer.col.legal": "Legal",
    "footer.copyright": "© {year} Elite Calisthenics. Built for athletes.",
    "footer.craft": "Crafted with intent. Trained with discipline.",
  },
  ru: {
    // Navbar
    "nav.programs": "Программы",
    "nav.exercises": "Упражнения",
    "nav.dashboard": "Дашборд",
    "nav.leaderboard": "Рейтинг",
    "nav.recovery": "Восстановление",
    "nav.coach": "AI-тренер",
    "nav.records": "Рекорды",
    "nav.menu": "Питание",
    "nav.pricing": "Тарифы",
    "nav.signin": "Войти",
    "nav.cta": "Начать тренировки",
    "nav.signout": "Выйти",
    "nav.lang": "EN",

    // Hero
    "hero.badge": "Бета-доступ · адаптивные тренировки",
    "hero.title1": "Тренируй тело,",
    "hero.title2": "для которого ты создан.",
    "hero.subtitle":
      "Определи свой уровень в калистенике, получи подходящий тренировочный путь и отслеживай свой прогресс.",
    "hero.cta1": "УЗНАТЬ СВОЙ УРОВЕНЬ",
    "hero.cta2": "СМОТРЕТЬ ТРЕНИРОВКИ",
    "hero.stat1": "Бета-доступ",
    "hero.stat2": "БЕТА-ДОСТУП",
    "hero.stat3": "Прогресс в своём темпе",
    "hero.stat4": "Структурированные тренировки",
    "hero.betaLead": "Стань одним из первых спортсменов Elite Calisthenics.",
    "hero.live": "Идёт тренировка",
    "hero.liveSet": "Подтягивания · Подход 3 из 5",
    "hero.weekly": "Объём за неделю",

    // Programs
    "programs.eyebrow": "Программы тренировок",
    "programs.title1": "От первого повторения",
    "programs.title2": "до фронт-левера.",
    "programs.subtitle":
      "Структурированные прогрессии от элитных тренеров калистеники. Выбери уровень — мы адаптируем программу под твою неделю.",
    "programs.weeks.beg": "6–8 недель",
    "programs.weeks.int": "10–12 недель",
    "programs.weeks.adv": "12–24 недели",
    "programs.level.beg": "Начинающий",
    "programs.level.int": "Средний",
    "programs.level.adv": "Продвинутый",
    "programs.explore": "Открыть программы",
    "programs.beg.1": "Первое подтягивание",
    "programs.beg.2": "Первое отжимание на брусьях",
    "programs.beg.3": "База силы",
    "programs.int.1": "10 подтягиваний",
    "programs.int.2": "20 отжиманий на брусьях",
    "programs.int.3": "Набор массы",
    "programs.adv.1": "Выход силой",
    "programs.adv.2": "Фронт-левер",
    "programs.adv.3": "Подтягивание на одной руке",

    // Features
    "features.eyebrow": "Платформа",
    "features.title1": "Всё, что нужно",
    "features.title2": "на турнике и вне его.",
    "features.lead":
      "Шесть направлений, один продукт. Сделано с атлетами высочайшего уровня калистеники.",
    "features.ai.t": "AI-тренер",
    "features.ai.d":
      "Адаптивная программа: читает твою форму и восстановление и за секунды перестраивает следующую тренировку.",
    "features.an.t": "Глубокая аналитика",
    "features.an.d":
      "Объём, интенсивность, серии и личные рекорды — недельные графики, мимо которых не пройти.",
    "features.tr.t": "Учёт повторений",
    "features.tr.d":
      "Подходы, повторения, отдых и темп за 5 секунд. Сделано под одну руку и под турник.",
    "features.cal.t": "Календарь тренировок",
    "features.cal.d":
      "Планируй и защищай свою серию календарём, построенным вокруг восстановления, а не вины.",
    "features.xp.t": "Достижения и XP",
    "features.xp.d":
      "Прокачивайся через каждый рубеж — от первого чистого подтягивания до строгого выхода силой.",
    "features.lb.t": "Мировой рейтинг",
    "features.lb.d":
      "Участвуй в недельных челленджах и поднимайся в глобальном рейтинге. Тренируйся с лучшими.",

    // Pricing
    "price.eyebrow": "Тарифы",
    "price.title": "По одному плану под каждую амбицию.",
    "price.lead": "Начни бесплатно. Перейди выше, когда захочешь тренера.",
    "price.popular": "Популярный",
    "price.starter": "Старт",
    "price.pro": "Pro",
    "price.elite": "Elite",
    "price.free": "Бесплатно",
    "price.forever": "навсегда",
    "price.month": "/ мес",
    "price.starter.d": "Выходи на турник. Базовое — навсегда бесплатно.",
    "price.pro.d": "Полный опыт атлета.",
    "price.elite.d": "Индивидуальный тренер 1 на 1.",
    "price.cta.starter": "Начать бесплатно",
    "price.cta.pro": "7 дней пробного",
    "price.cta.elite": "Подать заявку",
    "price.f.starter.1": "Библиотека упражнений",
    "price.f.starter.2": "Трекер тренировок",
    "price.f.starter.3": "Календарь и серии",
    "price.f.starter.4": "Мировые рейтинги",
    "price.f.starter.5": "Сезоны и достижения",
    "price.f.pro.1": "Все программы тренировок",
    "price.f.pro.2": "Чат с AI-тренером (адаптивно)",
    "price.f.pro.3": "Полная библиотека упражнений (200+)",
    "price.f.pro.4": "Аналитика и личные рекорды",
    "price.f.pro.5": "Приоритетная поддержка",
    "price.f.pro.6": "7 дней бесплатно",
    "price.f.elite.1": "Всё из Pro",
    "price.f.elite.2": "Восстановление (сон, усталость)",
    "price.f.elite.3": "План питания и макронутриенты",
    "price.f.elite.4": "Личный тренер в Telegram",
    "price.f.elite.5": "Персональная периодизация",

    // FAQ
    "faq.eyebrow": "FAQ",
    "faq.title": "Ответы на вопросы.",
    "faq.q1": "Нужен ли спортзал для Elite Calisthenics?",
    "faq.a1":
      "Нет. Турника и брусьев хватит для любой программы — от первого подтягивания до фронт-левера. Уличные площадки подходят идеально.",
    "faq.q2": "Я не могу подтянуться ни разу. Подойдёт ли мне?",
    "faq.a2":
      "Да. Осваивай первое подтягивание шаг за шагом и прогрессируй в своём темпе со структурированными тренировками. AI-тренер подстраивает интенсивность.",
    "faq.q3": "Чем это отличается от обычного фитнес-приложения?",
    "faq.a3":
      "Elite Calisthenics сделан именно под силу собственного тела на турнике. Каждая программа — от элитных тренеров калистеники, а не переделанный контент из зала.",
    "faq.q4": "Возвращаются ли деньги?",
    "faq.a4":
      "Нет. Платежи за подписку окончательные — возврата денег нет, оплаченный тариф нельзя отменить с возвратом или перенести. Скрытых платежей и автопродления тоже нет: по окончании срока аккаунт возвращается на бесплатный Starter. Пробные 7 дней — без карты.",
    "faq.q5": "Работает ли офлайн?",
    "faq.a5":
      "Тренировки кэшируются на устройстве — можно тренироваться без сети. Всё синхронизируется, как только появится интернет.",
    "faq.q6": "Что такое Calists?",
    "faq.a6":
      "Calists — это внутренняя валюта. Получаешь за каждую тренировку (1 повт = 1 Calist, минимум 10 за сессию) и за награды сезонов. Тратишь на тарифы: 1000 Calists = 30 дней Pro, 3000 = 30 дней Elite.",
    "faq.q7": "Как работают Сезоны?",
    "faq.a7":
      "Сезоны — это вызовы с ограничением по времени. Каждое повторение даёт 1 очко прогресса. Достиг цели — забирай бонусные Calists. Новый сезон каждый квартал.",
    "faq.q8": "Зачем нужно восстановление?",
    "faq.a8":
      "Ежедневно отмечай сон, питание, самочувствие и усталость мышц. AI-тренер использует эти данные, чтобы повышать или снижать нагрузку — тренируешься жёстко, когда восстановлен, и мягче, когда нет.",


    // CTA
    "cta.title1": "Осваивай первое подтягивание",
    "cta.title2": "шаг за шагом.",
    "cta.lead":
      "Присоединяйся к атлетам раннего доступа, которые тренируются умнее. Бесплатный старт. Оплаченные тарифы возврату не подлежат.",
    "cta.btn1": "Начать бесплатно",
    "cta.btn2": "Смотреть тарифы",

    // Footer
    "footer.tagline":
      "Элитная платформа для атлетов, которые строят силу на турнике. Тренируйся умнее. Подтягивайся выше. Держи дольше.",
    "footer.col.product": "Продукт",
    "footer.col.company": "Компания",
    "footer.col.resources": "Ресурсы",
    "footer.col.legal": "Юридическое",
    "footer.copyright": "© {year} Elite Calisthenics. Сделано для атлетов.",
    "footer.craft": "Создано с замыслом. Тренировано с дисциплиной.",
  },
};

type Ctx = {
  lang: Lang;
  fullLang: FullLang;
  setLang: (l: FullLang) => void;
  toggle: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "cali.lang";

function getInitial(): FullLang {
  if (typeof window === "undefined") return "ru";
  const stored = window.localStorage.getItem(STORAGE_KEY) as FullLang | null;
  if (stored === "en" || stored === "ru" || stored === "uz") return stored;
  const nav = window.navigator?.language?.toLowerCase() ?? "";
  return nav.startsWith("en") ? "en" : "ru";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [fullLang, setLangState] = useState<FullLang>("ru");
  const lang: Lang = fullLang === "uz" ? "en" : fullLang;

  useEffect(() => {
    setLangState(getInitial());
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = fullLang;
    }
  }, [fullLang]);

  const setLang = useCallback((l: FullLang) => {
    setLangState(l);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, l);
    }
  }, []);

  const toggle = useCallback(() => {
    setLang(fullLang === "ru" ? "en" : fullLang === "en" ? "uz" : "ru");
  }, [fullLang, setLang]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const dict = dictionaries[lang] ?? dictionaries.en;
      let v = dict[key] ?? dictionaries.en[key] ?? key;
      if (vars) {
        for (const [k, val] of Object.entries(vars)) {
          v = v.replace(`{${k}}`, String(val));
        }
      }
      return v;
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, fullLang, setLang, toggle, t }), [lang, fullLang, setLang, toggle, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Fallback so non-wrapped trees don't crash; returns english.
    return {
      lang: "en" as Lang,
      fullLang: "en" as FullLang,
      setLang: () => {},
      toggle: () => {},
      t: (k: string) => dictionaries.en[k] ?? k,
    };
  }
  return ctx;
}

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { fullLang: lang, toggle } = useI18n();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={lang === "ru" ? "Switch to English" : lang === "en" ? "O‘zbek tiliga o‘tish" : "Переключить на русский"}
      className={
        "inline-flex h-9 items-center gap-1 rounded-full border border-border px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:border-accent hover:text-accent " +
        className
      }
    >
      <span aria-hidden>🌐</span>
      <span>{lang === "ru" ? "EN" : lang === "en" ? "UZ" : "RU"}</span>
    </button>
  );
}
