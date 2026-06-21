import { motion } from "framer-motion";
import { Flame, Mountain, Trophy } from "lucide-react";

const tiers = [
  {
    icon: Flame,
    level: "Beginner",
    color: "from-sky-400 to-cyan-300",
    programs: ["First Pull-up", "First Dip", "Strength Foundation"],
    weeks: "6–8 weeks",
  },
  {
    icon: Mountain,
    level: "Intermediate",
    color: "from-blue-400 to-indigo-300",
    programs: ["10 Pull-ups", "20 Dips", "Muscle Growth"],
    weeks: "10–12 weeks",
  },
  {
    icon: Trophy,
    level: "Advanced",
    color: "from-emerald-300 to-lime-300",
    programs: ["Muscle-Up", "Front Lever", "One Arm Pull-Up"],
    weeks: "12–24 weeks",
  },
];

export function Programs() {
  return (
    <section id="programs" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            Training Programs
          </p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="text-gradient">From your first rep</span>
            <br />
            <span className="text-gradient-primary">to the front lever.</span>
          </h2>
          <p className="mt-5 text-base text-muted-foreground">
            Structured progressions designed by elite calisthenics coaches. Pick your
            level — we'll adapt the program to your weekly performance.
          </p>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {tiers.map((tier, i) => (
            <motion.article
              key={tier.level}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="group relative overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-card)] transition-all hover:border-border-strong"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
                style={{ background: "var(--primary)" }}
              />

              <div className="flex items-center justify-between">
                <div
                  className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${tier.color}`}
                >
                  <tier.icon className="h-6 w-6 text-background" strokeWidth={2.5} />
                </div>
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {tier.weeks}
                </span>
              </div>

              <h3 className="mt-8 text-2xl font-bold tracking-tight">{tier.level}</h3>

              <ul className="mt-6 space-y-3">
                {tier.programs.map((p) => (
                  <li
                    key={p}
                    className="flex items-center justify-between border-t border-border pt-3 text-sm first:border-none first:pt-0"
                  >
                    <span className="font-medium">{p}</span>
                    <span className="text-muted-foreground transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </li>
                ))}
              </ul>

              <a
                href="#pricing"
                className="mt-8 inline-flex w-full items-center justify-center rounded-full border border-border-strong py-3 text-sm font-semibold transition-colors hover:bg-secondary"
              >
                Explore programs
              </a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
