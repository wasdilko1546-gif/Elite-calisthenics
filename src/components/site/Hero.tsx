import { motion } from "framer-motion";
import { ArrowRight, PlayCircle, Sparkles, Check } from "lucide-react";
import heroImage from "@/assets/hero-athlete.jpg";
import { useI18n } from "@/i18n/i18n";

export function Hero() {
  const { t, lang } = useI18n();
  const skills = lang === "ru"
    ? ["Подтягивания", "Отжимания на брусьях", "Выход силой", "Передний вис", "Стойка на руках"]
    : ["Pull-ups", "Parallel bar dips", "Muscle-up", "Front lever", "Handstand"];

  return (
    <section className="relative isolate overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: "var(--gradient-hero)" }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 70%)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              {t("hero.badge")}
            </motion.div>

            <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="text-5xl font-bold sm:text-6xl lg:text-7xl"
              >
                <span className="text-gradient">{t("hero.title1")}</span>
                <br />
                <span className="text-gradient-primary">{t("hero.title2")}</span>
              </motion.h1>
              <motion.a
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 3, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                href="/level-test"
                className="cali-quiz-float inline-flex shrink-0 items-center gap-2 rounded-full border border-accent/50 bg-accent/10 px-4 py-2 text-sm font-bold text-accent shadow-[var(--shadow-glow-primary)] transition hover:scale-105 hover:bg-accent/20"
              >
                <Sparkles className="h-4 w-4" /> Cali Quiz
              </motion.a>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
            >
              {t("hero.subtitle")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <a
                href="/level-test"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow-primary)] transition-transform hover:scale-[1.02]"
              >
                {t("hero.cta1")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a
                href="/programs"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-border-strong px-6 py-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                <PlayCircle className="h-4 w-4 text-accent" />
                {t("hero.cta2")}
              </a>
            </motion.div>

            <motion.ul
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 3, delay: 0.4 }}
              className="mt-10 flex flex-wrap gap-x-5 gap-y-3"
            >
              {skills.map((skill) => (
                <li key={skill} className="inline-flex items-center gap-2 text-sm font-medium text-foreground/90">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-accent/15 text-accent"><Check className="h-3 w-3" /></span>
                  {skill}
                </li>
              ))}
            </motion.ul>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 3, delay: 0.55 }}
              className="mt-8 border-l-2 border-accent pl-4"
            >
              <div className="text-xs font-bold uppercase tracking-[0.25em] text-accent">{t("hero.stat2")}</div>
              <p className="mt-2 text-sm text-muted-foreground">{t("hero.betaLead")}</p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="grain relative overflow-hidden rounded-[2rem] border border-border-strong shadow-[var(--shadow-elevated)]">
              <img
                src={heroImage}
                alt={t("hero.title1")}
                width={1536}
                height={1536}
                className="aspect-[4/5] w-full object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 40%, color-mix(in oklab, var(--background) 85%, transparent) 100%)",
                }}
              />

              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="glass-strong absolute left-5 top-5 rounded-xl p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 animate-pulse-glow rounded-full bg-accent shadow-[0_0_12px_var(--accent)]" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {t("hero.live")}
                    </p>
                    <p className="text-sm font-semibold">{t("hero.liveSet")}</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="glass-strong absolute right-5 bottom-5 rounded-xl p-4"
              >
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("hero.weekly")}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight">
                  <span className="text-gradient-primary">+24%</span>
                </p>
                <div className="mt-2 flex items-end gap-1">
                  {[40, 60, 35, 75, 55, 90, 70].map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h * 0.3}px` }}
                      className="w-1.5 rounded-full bg-primary/40 last:bg-accent"
                    />
                  ))}
                </div>
              </motion.div>
            </div>

            <div
              aria-hidden
              className="absolute -left-10 -top-10 -z-10 h-40 w-40 rounded-full opacity-50 blur-3xl"
              style={{ background: "var(--primary)" }}
            />
            <div
              aria-hidden
              className="absolute -bottom-10 -right-10 -z-10 h-40 w-40 rounded-full opacity-30 blur-3xl"
              style={{ background: "var(--accent)" }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
