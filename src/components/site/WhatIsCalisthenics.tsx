import { motion } from "framer-motion";
import { Dumbbell, TrendingUp, Clock, HeartPulse } from "lucide-react";
import { useI18n } from "@/i18n/i18n";

export function WhatIsCalisthenics() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);

  const compare = [
    {
      t: L("Gym", "Зал"),
      lines: [
        L("Iron weights, machines, membership", "Штанга, тренажёры, абонемент"),
        L("Isolates muscles one at a time", "Изолирует мышцы по одной"),
        L("Great for size, less for control", "Хорошо для массы, хуже для контроля"),
      ],
    },
    {
      t: L("Calisthenics", "Калистеника"),
      lines: [
        L("Your body + a bar. Free, anywhere.", "Твоё тело + турник. Бесплатно, где угодно."),
        L("Whole-body strength: pull, push, core", "Сила всего тела: тяга, жим, кор"),
        L("Builds real control, mobility, tendons", "Развивает контроль, мобильность, связки"),
      ],
    },
  ];

  const timeline = [
    { icon: Clock, t: L("Weeks 1–4", "Недели 1–4"), d: L("Nervous system learns the movement. Small visible change — huge internal one.", "Нервная система учит движение. Снаружи мало, внутри — много.") },
    { icon: TrendingUp, t: L("Months 2–3", "Месяцы 2–3"), d: L("Reps go up, first clean pull-up / dip lands. Real strength.", "Повторения растут, приходит первое чистое подтягивание/брусья.") },
    { icon: HeartPulse, t: L("Months 4–12", "Месяцы 4–12"), d: L("Muscle-ups, front lever progressions. The body starts to look built.", "Выход силой, прогрессии фронт-левера. Тело становится «сделанным».") },
  ];

  return (
    <section id="what" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            {L("Start here", "Начни отсюда")}
          </p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="text-gradient">{L("What is calisthenics?", "Что такое калистеника?")}</span>
          </h2>
          <p className="mt-5 text-base text-muted-foreground">
            {L(
              "Calisthenics is training with your own bodyweight — mostly on a pull-up bar and parallel bars. No machines, no ego, just clean strength. If you can lift yourself, you're strong for real life.",
              "Калистеника — это тренировки со своим весом, в основном на турнике и брусьях. Без тренажёров и понтов, только чистая сила. Если можешь поднять себя — ты силён по-настоящему.",
            )}
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {compare.map((c, i) => (
            <motion.div
              key={c.t}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`rounded-3xl border p-8 ${
                i === 1 ? "border-accent/40 bg-card shadow-[var(--shadow-glow-primary)]" : "border-border bg-card"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${i === 1 ? "bg-[var(--gradient-primary)] text-primary-foreground" : "bg-secondary"}`}>
                  <Dumbbell className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold">{c.t}</h3>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-foreground/90">
                {c.lines.map((l) => <li key={l}>• {l}</li>)}
              </ul>
            </motion.div>
          ))}
        </div>

        <div className="mt-16">
          <h3 className="text-center text-2xl font-bold">
            {L("Why you can't expect results in a week", "Почему за неделю результата не будет")}
          </h3>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">
            {L(
              "Real strength is built in months, not days. Muscles adapt in weeks, tendons and joints take months. Rushing = injury. Consistency = results.",
              "Настоящая сила строится месяцами, а не днями. Мышцы адаптируются за недели, связки и суставы — за месяцы. Спешить = травма. Стабильность = результат.",
            )}
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {timeline.map((s, i) => (
              <motion.div
                key={s.t}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <s.icon className="h-5 w-5 text-accent" />
                <div className="mt-3 text-xs font-bold uppercase tracking-wider text-accent">{s.t}</div>
                <p className="mt-2 text-sm text-foreground/90">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
