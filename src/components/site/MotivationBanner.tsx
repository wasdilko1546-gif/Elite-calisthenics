import { motion } from "framer-motion";
import { Quote, Flame } from "lucide-react";
import { useI18n } from "@/i18n/i18n";

const quotes = {
  en: [
    { q: "The body achieves what the mind believes.", a: "Napoleon Hill" },
    { q: "Strength does not come from winning. Your struggles develop your strengths.", a: "Arnold Schwarzenegger" },
    { q: "You don't have to be extreme — just consistent.", a: "Calisthenics Pro" },
    { q: "Every pull-up is a victory over the version of you who couldn't.", a: "Hannibal For King" },
    { q: "Discipline is choosing what you want most over what you want now.", a: "Abraham Lincoln" },
    { q: "Your only limit is the story you keep telling yourself.", a: "Frank Medrano" },
  ],
  ru: [
    { q: "Тело делает то, во что верит разум.", a: "Наполеон Хилл" },
    { q: "Сила приходит не из побед — а из борьбы, которая делает тебя сильнее.", a: "Арнольд Шварценеггер" },
    { q: "Не нужно быть экстремальным — нужно быть постоянным.", a: "Calisthenics Pro" },
    { q: "Каждое подтягивание — победа над тем, кем ты был вчера.", a: "Ганнибал Кинг" },
    { q: "Дисциплина — это выбор главного над сиюминутным.", a: "Авраам Линкольн" },
    { q: "Твой единственный предел — история, которую ты себе рассказываешь.", a: "Фрэнк Медрано" },
  ],
};

export function MotivationBanner() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const list = quotes[lang];

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_30%,oklch(0.78_0.22_245/0.18),transparent_60%)]" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-accent">
            <Flame className="h-3 w-3" /> {L("Motivation", "Мотивация")}
          </div>
          <h2 className="mt-5 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            {L("Words that move you", "Слова, которые двигают")}
            <br />
            <span className="bg-[var(--gradient-primary)] bg-clip-text text-transparent">
              {L("when reps get heavy.", "когда подходы тяжелы.")}
            </span>
          </h2>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((m, i) => (
            <motion.figure
              key={m.q}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-7 transition hover:border-accent/40 hover:shadow-[var(--shadow-glow-primary)]"
            >
              <div className="absolute -right-4 -top-4 text-[140px] leading-none text-accent/5 transition group-hover:text-accent/10">
                <Quote className="h-32 w-32" />
              </div>
              <blockquote className="relative text-lg font-medium leading-snug tracking-tight">
                "{m.q}"
              </blockquote>
              <figcaption className="relative mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                <span className="h-px w-6 bg-accent" />
                {m.a}
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
