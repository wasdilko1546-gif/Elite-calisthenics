import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { SiteLayout, PageHeader, difficultyBadge } from "@/components/site/SiteLayout";
import {
  exercises,
  exerciseCategories,
  type ExerciseCategory,
} from "@/data/training";

export const Route = createFileRoute("/exercises")({
  head: () => ({
    meta: [
      { title: "Exercise Library — Calisthenics Pro" },
      { name: "description", content: "Searchable library of bodyweight exercises for bars: pull-ups, dips, core, grip, mobility and more." },
      { property: "og:title", content: "Exercise Library — Calisthenics Pro" },
      { property: "og:description", content: "Every bodyweight movement you need, documented with form cues." },
      { property: "og:url", content: "/exercises" },
    ],
    links: [{ rel: "canonical", href: "/exercises" }],
  }),
  component: ExercisesPage,
});

function ExercisesPage() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<ExerciseCategory | "All">("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((e) => {
      if (active !== "All" && e.category !== active) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.muscles.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [query, active]);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Exercise Library"
        title="Every movement, mastered."
        subtitle="Search by name, muscle or category. Each entry includes form cues and the most common mistakes."
      />

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Search */}
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exercises, muscles, cues…"
              aria-label="Search exercises"
              className="w-full rounded-full border border-border bg-surface py-3.5 pl-11 pr-11 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="mt-5 flex flex-wrap gap-2">
            {(["All", ...exerciseCategories] as const).map((cat) => {
              const isActive = active === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActive(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border text-muted-foreground hover:border-border-strong hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Results */}
          <p className="mt-6 text-xs uppercase tracking-wider text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "exercise" : "exercises"}
          </p>

          <div className="mt-4 grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ex, i) => (
              <motion.article
                key={ex.slug}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.02, 0.3) }}
                className="group flex flex-col bg-card p-6 transition-colors hover:bg-surface-elevated"
              >
                <div className="flex items-center justify-between">
                  <span className={difficultyBadge(ex.difficulty)}>{ex.difficulty}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {ex.category}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold tracking-tight">{ex.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {ex.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {ex.muscles.map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </motion.article>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full bg-card p-16 text-center">
                <p className="text-sm text-muted-foreground">
                  No exercises match your search. Try a different term or category.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
