import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { useEffect, useState } from "react";
import { ArrowLeft, Calendar as CalendarIcon, Clock, Lock, Check, Play } from "lucide-react";
import { SiteLayout, PageHeader, difficultyBadge } from "@/components/site/SiteLayout";
import { programs, buildWeeks } from "@/data/training";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/programs/$slug")({
  head: ({ params }) => {
    const p = programs.find((x) => x.slug === params.slug);
    const title = p ? `${p.name} — Elite Calisthenics` : "Program — Elite Calisthenics";
    const desc = p?.description ?? "Calisthenics training program.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
      links: [{ rel: "canonical", href: `/programs/${params.slug}` }],
    };
  },
  component: ProgramDetail,
});

function ProgramDetail() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const categoryLabel = (category: string) => lang === "ru" ? ({ Pull: "Тяга", Push: "Жим", Skill: "Навык", Strength: "Сила" }[category] ?? category) : category;
  const difficultyLabel = (difficulty: string) => lang === "ru" ? ({ Beginner: "Начинающий", Intermediate: "Средний", Advanced: "Продвинутый" }[difficulty] ?? difficulty) : difficulty;
  const phaseLabel = (phase: string) => lang === "ru" ? ({ Foundation: "Основа", Volume: "Объём", Intensity: "Интенсивность", Peak: "Пик", Deload: "Разгрузка", Test: "Проверка" }[phase] ?? phase) : phase;
  const program = programs.find((p) => p.slug === slug);
  const [userPlan, setUserPlan] = useState<string>("starter");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        const { data: p } = await supabase.from("profiles").select("plan").eq("user_id", data.user.id).maybeSingle();
        if (p?.plan) setUserPlan(p.plan);
      }
    });
  }, []);

  if (!program) {
    return (
      <SiteLayout>
        <PageHeader title={L("Program not found", "Программа не найдена")} />
        <div className="mx-auto max-w-3xl px-4 py-12">
          <Link to="/programs" className="text-sm text-accent hover:underline">← {L("Back to programs", "Назад к программам")}</Link>
        </div>
      </SiteLayout>
    );
  }

  const rank = { starter: 0, pro: 1, elite: 2 } as const;
  const req = program.requiredPlan ?? "starter";
  const locked = rank[userPlan as keyof typeof rank] < rank[req];

  const start = async () => {
    if (!userId) {
      navigate({ to: "/auth" });
      return;
    }
    if (locked) {
      (window.location.href = `/auth?plan=${req}`);
      return;
    }
    const { data, error } = await supabase
      .from("workouts")
      .insert({ user_id: userId, program_slug: program.slug, name: program.name })
      .select()
      .single();
    if (error) return toast.error(error.message);
    toast.success(L("Program started — let's go!", "Программа запущена!"));
    navigate({ to: "/app" });
  };

  return (
    <SiteLayout>
      <header className="relative pt-32 pb-10 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)", opacity: 0.5 }} />
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link to="/programs" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> {L("All programs", "Все программы")}
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className={difficultyBadge(program.difficulty)}>{categoryLabel(program.category)}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{difficultyLabel(program.difficulty)}</span>
            {req !== "starter" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                <Lock className="h-3 w-3" /> {req.toUpperCase()}
              </span>
            )}
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
            <span className="text-gradient">{lang === "ru" ? program.nameRu : program.name}</span>
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{lang === "ru" ? program.taglineRu : program.tagline}</p>
        </div>
      </header>

      <section className="pb-24">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:px-8">
          <div>
            <p className="text-base leading-relaxed text-foreground/90">{lang === "ru" ? program.descriptionRu : program.description}</p>

            <h2 className="mt-10 text-xl font-bold">{L("Week-by-week plan", "План по неделям")}</h2>
            <div className="mt-4 space-y-3">
              {buildWeeks(program).map((w) => (
                <details key={w.week} className="group rounded-2xl border border-border bg-card open:border-border-strong" open={w.week <= 2}>
                  <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">{L("Week", "Неделя")} {w.week}</span>
                      <span className="text-sm font-semibold">{phaseLabel(w.phase)}</span>
                    </div>
                    <span className="text-xs text-muted-foreground transition group-open:rotate-180">▾</span>
                  </summary>
                  <ul className="divide-y divide-border border-t border-border">
                    {w.days.map((d) => (
                      <li key={d.day} className="grid grid-cols-[60px_1fr_auto] items-center gap-3 px-5 py-3 text-sm">
                        <span className="text-xs font-semibold uppercase tracking-wider text-accent">{d.day}</span>
                        <span className="text-foreground/90">{lang === "ru" ? d.focusRu : d.focus}</span>
                        <span className="text-xs font-mono text-muted-foreground">{lang === "ru" ? d.setsRu : d.sets}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>

            <h2 className="mt-10 text-xl font-bold">{L("What you'll earn", "Что вы получите")}</h2>
            <ul className="mt-4 space-y-2 text-sm text-foreground/90">
              {[
                L("Adaptive sessions tracked in your dashboard", "Адаптивные тренировки в личном кабинете"),
                L("Calists for every completed workout (1 rep = 1 Calist)", "Calists за каждую тренировку (1 повт = 1 Calist)"),
                L("Season points toward exclusive rewards", "Очки сезонов и эксклюзивные награды"),
              ].map((line) => (
                <li key={line} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{line}</li>
              ))}
            </ul>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5">
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-muted-foreground"><CalendarIcon className="h-4 w-4 text-accent" /> {L("Length", "Длительность")}</dt>
                  <dd className="font-semibold">{program.weeks} {L("weeks", "нед")}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="flex items-center gap-2 text-muted-foreground"><Clock className="h-4 w-4 text-accent" /> {L("Frequency", "Частота")}</dt>
                  <dd className="font-semibold">{program.sessionsPerWeek}× / {L("wk", "нед")}</dd>
                </div>
              </dl>
            </div>

            {locked ? (
              <button onClick={start} className="flex w-full items-center justify-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-6 py-3.5 text-sm font-bold text-accent">
                <Lock className="h-4 w-4" /> {L(`Unlock with ${req.toUpperCase()}`, `Открыть с ${req.toUpperCase()}`)}
              </button>
            ) : (
              <button onClick={start} className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow-primary)]">
                <Play className="h-4 w-4" /> {L("Start program", "Начать программу")}
              </button>
            )}
            <p className="text-center text-xs text-muted-foreground">
              {L("Tracks in your dashboard. Paid plans are non-refundable.", "Сохраняется в кабинете. Оплаченные тарифы возврату не подлежат.")}
            </p>
          </aside>
        </div>
      </section>
    </SiteLayout>
  );
}
