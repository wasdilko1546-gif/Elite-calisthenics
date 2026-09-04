import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Search, X, Lock, Play, AlertTriangle, Check, ExternalLink } from "lucide-react";
import { SiteLayout, PageHeader, difficultyBadge } from "@/components/site/SiteLayout";
import {
  exercises,
  exerciseCategories,
  type ExerciseCategory,
  type Exercise,
} from "@/data/training";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { exerciseRu, categoryRu, difficultyRu, muscleRu } from "@/data/exercises.ru";
import catPullups from "@/assets/cat-pullups.jpg";
import catDips from "@/assets/cat-dips.jpg";
import catCore from "@/assets/cat-core.jpg";
import catLegs from "@/assets/cat-legs.jpg";
import catGrip from "@/assets/cat-grip.jpg";
import catStrength from "@/assets/cat-strength.jpg";
import catMobility from "@/assets/cat-mobility.jpg";

export const Route = createFileRoute("/exercises")({
  head: () => ({
    meta: [
      { title: "Упражнения по калистенике — Elite Calisthenics" },
      { name: "description", content: "Библиотека упражнений по калистенике: подтягивания, брусья, кор, хват, мобильность и техника выполнения." },
      { property: "og:title", content: "Упражнения по калистенике — Elite Calisthenics" },
      { property: "og:description", content: "Упражнения с подсказками по технике, частыми ошибками и видео." },
      { property: "og:url", content: "https://elite-calisthenics.lovable.app/exercises" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://elite-calisthenics.lovable.app/exercises" }],
  }),
  component: ExercisesPage,
});

const rank = { starter: 0, pro: 1, elite: 2 } as const;

const categoryImage: Record<string, string> = {
  "Pull-ups": catPullups,
  "Dips": catDips,
  "Core": catCore,
  "Legs": catLegs,
  "Grip": catGrip,
  "Strength": catStrength,
  "Mobility": catMobility,
};

const ytWatchUrl = (videoUrl?: string) => {
  if (!videoUrl) return null;
  const m = videoUrl.match(/embed\/([^?]+)/);
  return m ? `https://www.youtube.com/watch?v=${m[1]}` : videoUrl;
};

function ExercisesPage() {
  const { lang } = useI18n();
  
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const ru = lang === "ru";
  const tx = (e: { slug: string; name: string; description: string; cues: string[]; mistakes: string[] }) => {
    const t = ru ? exerciseRu[e.slug] : undefined;
    return {
      name: t?.name ?? e.name,
      description: t?.description ?? e.description,
      cues: t?.cues ?? e.cues,
      mistakes: t?.mistakes ?? e.mistakes,
    };
  };
  const tCat = (c: string) => (ru ? categoryRu[c] ?? c : c);
  const tDiff = (d: string) => (ru ? difficultyRu[d] ?? d : d);
  const tMuscle = (m: string) => (ru ? muscleRu[m] ?? m : m);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<ExerciseCategory | "All">("All");
  const [selected, setSelected] = useState<Exercise | null>(null);
  const [userPlan, setUserPlan] = useState<string>("starter");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: p } = await supabase.from("profiles").select("plan").eq("user_id", data.user.id).maybeSingle();
        if (p?.plan) setUserPlan(p.plan);
      }
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((e) => {
      if (active !== "All" && e.category !== active) return false;
      if (!q) return true;
      const t = ru ? exerciseRu[e.slug] : undefined;
      const hay = [e.name, e.description, ...e.muscles, t?.name ?? "", t?.description ?? ""]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, active, ru]);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Exercise Library", "Библиотека упражнений")}
        title={L("Every movement, mastered.", "Каждое движение — в деталях.")}
        subtitle={L(
          "Search by name, muscle or category. Each entry includes form cues, common mistakes and a demo video.",
          "Ищите по названию, мышце или категории. К каждому — техника, ошибки и видео."
        )}
      />

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={L("Search exercises, muscles, cues…", "Поиск: упражнения, мышцы, техника…")}
              aria-label={L("Search exercises", "Поиск упражнений")}
              className="w-full rounded-full border border-border bg-surface py-3.5 pl-11 pr-11 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label={L("Clear", "Очистить поиск")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {(["All", ...exerciseCategories] as const).map((cat) => {
              const isActive = active === cat;
              const label = cat === "All" ? L("All", "Все") : tCat(cat);
              return (
                <button
                  key={cat}
                  onClick={() => setActive(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isActive ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:border-border-strong hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-xs uppercase tracking-wider text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? L("exercise", "упражнение") : L("exercises", "упражнений")}
          </p>

          <div className="mt-4 grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ex, i) => {
              const req = ex.requiredPlan ?? "starter";
              const locked = rank[userPlan as keyof typeof rank] < rank[req];
              return (
                <motion.button
                  key={ex.slug}
                  onClick={() => setSelected(ex)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: Math.min(i * 0.02, 0.3) }}
                  className="group hover-lift flex flex-col items-start overflow-hidden bg-card text-left transition-colors hover:bg-surface-elevated"
                >
                  <div className="relative h-36 w-full overflow-hidden">
                    <img
                      src={categoryImage[ex.category]}
                      alt={`${tCat(ex.category)} — ${tx(ex).name}`}
                      loading="lazy"
                      width={800}
                      height={512}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                    <div className="absolute right-3 top-3 flex items-center gap-1.5">
                      {req !== "starter" && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-background/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-accent backdrop-blur">
                          {locked && <Lock className="h-2.5 w-2.5" />} {req.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex w-full flex-col p-6 pt-4">
                    <div className="flex w-full items-center justify-between">
                      <span className={difficultyBadge(ex.difficulty)}>{tDiff(ex.difficulty)}</span>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{tCat(ex.category)}</span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold tracking-tight">{tx(ex).name}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{tx(ex).description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {ex.muscles.map((m) => (
                        <span key={m} className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">{tMuscle(m)}</span>
                      ))}
                    </div>
                  </div>
                </motion.button>
              );
            })}
            {filtered.length === 0 && (
              <div className="col-span-full bg-card p-16 text-center">
                <p className="text-sm text-muted-foreground">{L("No exercises match your search.", "Ничего не найдено.")}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl border-border bg-card">
          {selected && (() => {
            const req = selected.requiredPlan ?? "starter";
            const locked = rank[userPlan as keyof typeof rank] < rank[req];
            return (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-2">
                    <span className={difficultyBadge(selected.difficulty)}>{tDiff(selected.difficulty)}</span>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{tCat(selected.category)}</span>
                    {req !== "starter" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                        {locked && <Lock className="h-2.5 w-2.5" />} {req.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <DialogTitle className="text-2xl">{tx(selected).name}</DialogTitle>
                  <DialogDescription>{tx(selected).description}</DialogDescription>
                </DialogHeader>

                {!locked && (
                  <div className="space-y-2">
                    <div className="aspect-video overflow-hidden rounded-xl border border-border bg-background">
                      {selected.videoUrl ? (
                        <iframe src={selected.videoUrl} title={tx(selected).name} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="h-full w-full" />
                      ) : (
                        <img src={categoryImage[selected.category]} alt={`${tCat(selected.category)} — ${tx(selected).name}`} className="h-full w-full object-cover" />
                      )}
                    </div>
                    {selected.videoUrl && (
                      <a
                        href={ytWatchUrl(selected.videoUrl) ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" /> {L("Open on YouTube", "Открыть на YouTube")}
                      </a>
                    )}
                  </div>
                )}
                {locked && (
                  <div className="rounded-xl border border-accent/40 bg-accent/5 p-5 text-center">
                    <Lock className="mx-auto h-6 w-6 text-accent" />
                    <p className="mt-2 text-sm font-semibold">{L(`Unlock with ${req.toUpperCase()}`, `Открой с ${req.toUpperCase()}`)}</p>
                    <button onClick={() => (window.location.href = `/auth?plan=${req}`)} className="mt-3 rounded-full bg-gradient-primary px-5 py-2 text-xs font-bold text-primary-foreground">
                      {L("Upgrade plan", "Повысить тариф")}
                    </button>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
                      <Play className="h-3 w-3" /> {L("Form cues", "Техника")}
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {tx(selected).cues.map((c) => <li key={c} className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />{c}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-destructive">
                      <AlertTriangle className="h-3 w-3" /> {L("Avoid", "Ошибки")}
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {tx(selected).mistakes.map((m) => <li key={m} className="flex items-start gap-2"><X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />{m}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 border-t border-border pt-4">
                  {selected.muscles.map((m) => (
                    <span key={m} className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">{tMuscle(m)}</span>
                  ))}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
