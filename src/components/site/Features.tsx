import { motion } from "framer-motion";
import { Activity, Brain, Calendar, LineChart, Trophy, Users } from "lucide-react";
import { useI18n } from "@/i18n/i18n";

export function Features() {
  const { t } = useI18n();
  const features = [
    { icon: Brain, title: t("features.ai.t"), text: t("features.ai.d") },
    { icon: LineChart, title: t("features.an.t"), text: t("features.an.d") },
    { icon: Activity, title: t("features.tr.t"), text: t("features.tr.d") },
    { icon: Calendar, title: t("features.cal.t"), text: t("features.cal.d") },
    { icon: Trophy, title: t("features.xp.t"), text: t("features.xp.d") },
    { icon: Users, title: t("features.lb.t"), text: t("features.lb.d") },
  ];

  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 mx-auto h-px max-w-7xl"
        style={{
          background:
            "linear-gradient(90deg, transparent, var(--border-strong), transparent)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
              {t("features.eyebrow")}
            </p>
            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              <span className="text-gradient">{t("features.title1")}</span>
              <br />
              <span className="text-gradient-primary">{t("features.title2")}</span>
            </h2>
          </div>
          <p className="max-w-sm text-base text-muted-foreground lg:text-right">
            {t("features.lead")}
          </p>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group relative bg-card p-8 transition-colors hover:bg-surface-elevated"
            >
              <div className="grid h-11 w-11 place-items-center rounded-xl border border-border-strong bg-surface text-accent transition-all group-hover:border-accent/40 group-hover:text-accent group-hover:shadow-[0_0_30px_-10px_var(--accent)]">
                <f.icon className="h-5 w-5" strokeWidth={2} />
              </div>
              <h3 className="mt-6 text-lg font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
