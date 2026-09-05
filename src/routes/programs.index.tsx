import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Clock, Calendar as CalendarIcon, ArrowRight, Lock } from "lucide-react";
import { SiteLayout, PageHeader, difficultyBadge } from "@/components/site/SiteLayout";
import { programs } from "@/data/training";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";

export const Route = createFileRoute("/programs/")({
  head: () => ({
    meta: [
      { title: "Программы тренировок — Elite Calisthenics" },
      { name: "description", content: "Структурированные программы по калистенике для турника и брусьев — от начального до продвинутого уровня." },
      { property: "og:title", content: "Программы тренировок — Elite Calisthenics" },
      { property: "og:description", content: "Пошаговые программы по калистенике для любого уровня подготовки." },
      { property: "og:url", content: "https://elite-calisthenics.lovable.app/programs" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://elite-calisthenics.lovable.app/programs" }],
  }),
  component: ProgramsPage,
});

const tiers = ["Beginner", "Intermediate", "Advanced"] as const;
const rank = { starter: 0, pro: 1, elite: 2 } as const;

function ProgramsPage() {
  const { lang } = useI18n();
  const navigate = useNavigate();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [userPlan, setUserPlan] = useState<string>("starter");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: p } = await supabase.from("profiles").select("plan").eq("user_id", data.user.id).maybeSingle();
        if (p?.plan) setUserPlan(p.plan);
      }
    });
  }, []);

  const tierLabel = (t: typeof tiers[number]) =>
    t === "Beginner" ? L("Beginner", "Начинающий")
      : t === "Intermediate" ? L("Intermediate", "Средний")
      : L("Advanced", "Продвинутый");
  const categoryLabel = (category: string) => ({ Pull: "Тяга", Push: "Жим", Skill: "Навык", Strength: "Сила" }[category] ?? category);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Programs", "Программы")}
        title={L("Find your next progression.", "Твой следующий шаг.")}
        subtitle={L(
          "Nine structured programs across three levels — every session adapts to your weekly performance.",
          "Девять программ на трёх уровнях — каждая сессия подстраивается под твою неделю."
        )}
      />

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {tiers.map((tier) => {
            const list = programs.filter((p) => p.difficulty === tier);
            return (
              <div key={tier} className="mt-12 first:mt-0">
                <div className="mb-6 flex items-baseline justify-between">
                  <h2 className="text-2xl font-bold tracking-tight">{tierLabel(tier)}</h2>
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">
                    {list.length} {L("programs", "программ")}
                  </span>
                </div>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {list.map((p, i) => {
                    const req = p.requiredPlan ?? "starter";
                    const locked = rank[userPlan as keyof typeof rank] < rank[req];
                    return (
                      <motion.article
                        key={p.slug}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 0.5, delay: i * 0.05 }}
                        className={`group relative flex flex-col rounded-2xl border bg-card p-6 transition-all hover:shadow-[var(--shadow-card)] ${
                          locked ? "border-border opacity-90" : "border-border hover:border-border-strong"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                           <span className={difficultyBadge(p.difficulty)}>{lang === "ru" ? categoryLabel(p.category) : p.category}</span>
                          <div className="flex items-center gap-1.5">
                            {req !== "starter" && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-accent">
                                {locked && <Lock className="h-2.5 w-2.5" />}
                                {req.toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                        <h3 className="mt-5 text-xl font-semibold tracking-tight">{lang === "ru" ? p.nameRu : p.name}</h3>
                        <p className="mt-2 text-sm text-muted-foreground">{lang === "ru" ? p.taglineRu : p.tagline}</p>
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground/90">{lang === "ru" ? p.descriptionRu : p.description}</p>

                        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="h-4 w-4 text-accent" />
                            <span className="text-muted-foreground">{p.weeks} {L("weeks", "нед")}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-accent" />
                            <span className="text-muted-foreground">{p.sessionsPerWeek}× / {L("wk", "нед")}</span>
                          </div>
                        </dl>

                        <Link
                          to="/programs/$slug"
                          params={{ slug: p.slug }}
                          className="mt-6 inline-flex items-center justify-between rounded-full border border-border-strong px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary"
                        >
                          {locked ? L(`Preview · ${req.toUpperCase()}`, `Подробнее · ${req.toUpperCase()}`) : L("Open program", "Открыть программу")}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </SiteLayout>
  );
}
