import { motion } from "framer-motion";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: "forever",
    desc: "Get on the bar. Forever free essentials.",
    features: [
      "Foundation program",
      "Basic workout tracker",
      "Exercise library (30+)",
      "Weekly progress recap",
    ],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/ month",
    desc: "The full athlete experience.",
    features: [
      "All training programs",
      "AI Coach (adaptive)",
      "Full exercise library (200+)",
      "Advanced analytics & PRs",
      "Training calendar & streaks",
      "Global leaderboards",
    ],
    cta: "Start 14-day trial",
    highlight: true,
  },
  {
    name: "Elite",
    price: "$29",
    period: "/ month",
    desc: "1:1 coaching, built around you.",
    features: [
      "Everything in Pro",
      "Monthly video form review",
      "Personalized periodization",
      "Direct chat with a coach",
      "Recovery & nutrition guidance",
    ],
    cta: "Apply for Elite",
    highlight: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            Pricing
          </p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="text-gradient">One plan per ambition.</span>
          </h2>
          <p className="mt-5 text-base text-muted-foreground">
            Start free. Upgrade when you're ready to be coached.
          </p>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className={`relative flex flex-col rounded-3xl border p-8 ${
                plan.highlight
                  ? "border-primary/40 bg-card shadow-[var(--shadow-glow-primary)]"
                  : "border-border bg-card"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
                  Most popular
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {plan.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{plan.desc}</p>
              </div>

              <ul className="mt-8 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm">
                    <span
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                        plan.highlight
                          ? "bg-accent text-accent-foreground"
                          : "bg-secondary text-foreground"
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href="#"
                className={`mt-8 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:scale-[1.02] ${
                  plan.highlight
                    ? "bg-[var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow-primary)]"
                    : "border border-border-strong text-foreground hover:bg-secondary"
                }`}
              >
                {plan.cta}
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
