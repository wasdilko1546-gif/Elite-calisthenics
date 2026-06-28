import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";
import heroImage from "@/assets/hero-athlete.jpg";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";

export function Hero() {
  const { t, lang } = useI18n();
  const [authed, setAuthed] = useState(false);
  const [athleteCount, setAthleteCount] = useState<number | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setAuthed(!!data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setAuthed(!!s?.user));
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .then(({ count }) => setAthleteCount(count ?? 0));
    return () => sub.subscription.unsubscribe();
  }, []);

  const fmt = (n: number | null) => (n == null ? "—" : n < 1000 ? String(n) : `${(n / 1000).toFixed(1)}K`);
  const stats = [
    { value: fmt(athleteCount), label: t("hero.stat1") },
    { value: lang === "ru" ? "Бета" : "Beta", label: t("hero.stat2") },
    { value: "1:1", label: t("hero.stat3") },
    { value: "8", label: t("hero.stat4") },
  ];

  const primaryHref = authed ? "/dashboard" : "/auth";
  const primaryLabel = authed
    ? lang === "ru" ? "Открыть дашборд" : "Go to dashboard"
    : t("hero.cta1");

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

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 text-5xl font-bold tracking-[-0.04em] sm:text-6xl lg:text-7xl"
            >
              <span className="text-gradient">{t("hero.title1")}</span>
              <br />
              <span className="text-gradient-primary">{t("hero.title2")}</span>
            </motion.h1>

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
                href={primaryHref}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gradient-primary)] px-7 py-4 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow-primary)] transition-transform hover:scale-[1.02]"
              >
                {primaryLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a
                href="#features"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-border-strong px-6 py-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                <PlayCircle className="h-4 w-4 text-accent" />
                {t("hero.cta2")}
              </a>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-14 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4"
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-2xl font-bold tracking-tight sm:text-3xl">
                    <span className="text-gradient-primary">{s.value}</span>
                  </dt>
                  <dd className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </dd>
                </div>
              ))}
            </motion.dl>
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
