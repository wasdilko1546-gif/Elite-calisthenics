import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Clock, Calendar as CalendarIcon, ArrowRight } from "lucide-react";
import { SiteLayout, PageHeader, difficultyBadge } from "@/components/site/SiteLayout";
import { programs } from "@/data/training";

export const Route = createFileRoute("/programs")({
  head: () => ({
    meta: [
      { title: "Training Programs — Calisthenics Pro" },
      { name: "description", content: "Structured calisthenics programs from your first pull-up to the front lever, designed by elite coaches." },
      { property: "og:title", content: "Training Programs — Calisthenics Pro" },
      { property: "og:description", content: "Beginner to advanced bodyweight strength programs for bars." },
      { property: "og:url", content: "/programs" },
    ],
    links: [{ rel: "canonical", href: "/programs" }],
  }),
  component: ProgramsPage,
});

const tiers = ["Beginner", "Intermediate", "Advanced"] as const;

function ProgramsPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Programs"
        title="Find your next progression."
        subtitle="Nine structured programs across three levels — every session adapts to your weekly performance."
      />

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {tiers.map((tier) => {
            const list = programs.filter((p) => p.difficulty === tier);
            return (
              <div key={tier} className="mt-12 first:mt-0">
                <div className="mb-6 flex items-baseline justify-between">
                  <h2 className="text-2xl font-bold tracking-tight">{tier}</h2>
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">
                    {list.length} programs
                  </span>
                </div>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {list.map((p, i) => (
                    <motion.article
                      key={p.slug}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-60px" }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                      className="group relative flex flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:border-border-strong hover:shadow-[var(--shadow-card)]"
                    >
                      <div className="flex items-center justify-between">
                        <span className={difficultyBadge(p.difficulty)}>{p.category}</span>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {p.difficulty}
                        </span>
                      </div>
                      <h3 className="mt-5 text-xl font-semibold tracking-tight">{p.name}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{p.tagline}</p>

                      <p className="mt-4 text-sm leading-relaxed text-muted-foreground/90">
                        {p.description}
                      </p>

                      <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4 text-accent" />
                          <span className="text-muted-foreground">{p.weeks} weeks</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-accent" />
                          <span className="text-muted-foreground">{p.sessionsPerWeek}× / week</span>
                        </div>
                      </dl>

                      <button className="mt-6 inline-flex items-center justify-between rounded-full border border-border-strong px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary">
                        Start program
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </motion.article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </SiteLayout>
  );
}
