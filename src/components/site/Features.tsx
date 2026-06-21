import { motion } from "framer-motion";
import {
  Activity,
  Brain,
  Calendar,
  LineChart,
  Trophy,
  Users,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Coach",
    text: "Adaptive programming that reads your performance and recovery — and reprograms tomorrow's session in seconds.",
  },
  {
    icon: LineChart,
    title: "Deep analytics",
    text: "Volume, intensity, streaks and personal records — visualized weekly so progress is impossible to ignore.",
  },
  {
    icon: Activity,
    title: "Rep-by-rep tracker",
    text: "Log sets, reps, rest and tempo in under five seconds. Built one-handed, designed for the bar.",
  },
  {
    icon: Calendar,
    title: "Training calendar",
    text: "Plan, schedule and protect your streak with a calendar built around recovery, not guilt.",
  },
  {
    icon: Trophy,
    title: "Achievements & XP",
    text: "Level up through every milestone — from your first clean pull-up to a strict muscle-up.",
  },
  {
    icon: Users,
    title: "Global leaderboards",
    text: "Compete in weekly challenges and climb the global ranks. Train with the best in the world.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      {/* divider line */}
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
              The Platform
            </p>
            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              <span className="text-gradient">Everything you need</span>
              <br />
              <span className="text-gradient-primary">on the bar and off it.</span>
            </h2>
          </div>
          <p className="max-w-sm text-base text-muted-foreground lg:text-right">
            Six pillars, one product. Built with athletes who train at the highest
            level of bodyweight strength.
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
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {f.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
