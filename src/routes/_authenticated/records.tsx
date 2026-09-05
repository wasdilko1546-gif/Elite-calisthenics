import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trophy, TrendingUp } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { exercises } from "@/data/training";
import { exerciseRu } from "@/data/exercises.ru";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export const Route = createFileRoute("/_authenticated/records")({
  head: () => ({ meta: [{ title: "Personal Records" }, { name: "robots", content: "noindex" }] }),
  component: RecordsPage,
});

type SetRow = { exercise_slug: string; reps: number; weight: number | null; created_at: string };
type PR = { slug: string; name: string; bestReps: number; bestWeight: number; at: string };

function RecordsPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [prs, setPrs] = useState<PR[]>([]);
  const [weekly, setWeekly] = useState<{ week: string; reps: number }[]>([]);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase
        .from("workout_sets")
        .select("exercise_slug,reps,weight,created_at")
        .eq("user_id", u.user.id)
        .order("created_at", { ascending: true });
      const rows = (data ?? []) as SetRow[];

      const map = new Map<string, PR>();
      rows.forEach((r) => {
        const ex = exercises.find((e) => e.slug === r.exercise_slug);
        const name = ex ? (lang === "ru" ? exerciseRu[ex.slug]?.name ?? ex.name : ex.name) : r.exercise_slug;
        const cur = map.get(r.exercise_slug);
        const w = r.weight ?? 0;
        if (!cur) {
          map.set(r.exercise_slug, { slug: r.exercise_slug, name, bestReps: r.reps, bestWeight: w, at: r.created_at });
        } else {
          if (r.reps > cur.bestReps) { cur.bestReps = r.reps; cur.at = r.created_at; }
          if (w > cur.bestWeight) cur.bestWeight = w;
        }
      });
      setPrs([...map.values()].sort((a, b) => b.bestReps - a.bestReps));

      // Weekly volume (last 8 weeks)
      const weeks = new Map<string, number>();
      const now = new Date();
      for (let i = 7; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i * 7);
        const key = `${d.getFullYear()}-W${weekOf(d)}`;
        weeks.set(key, 0);
      }
      rows.forEach((r) => {
        const d = new Date(r.created_at);
        const key = `${d.getFullYear()}-W${weekOf(d)}`;
        if (weeks.has(key)) weeks.set(key, (weeks.get(key) ?? 0) + r.reps);
      });
      setWeekly([...weeks.entries()].map(([week, reps]) => ({ week: week.split("-W")[1], reps })));
    })();
  }, [lang]);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Progress", "Прогресс")}
        title={L("Personal records", "Личные рекорды")}
        subtitle={L("Your best sets by exercise, computed live from your logs.", "Твои лучшие подходы, считаются из твоих тренировок.")}
      />
      <div className="mx-auto max-w-5xl space-y-6 px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><TrendingUp className="h-5 w-5 text-accent" /> {L("Weekly volume (reps)", "Объём по неделям (повт)")}</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="week" stroke="currentColor" opacity={0.5} fontSize={11} />
                <YAxis stroke="currentColor" opacity={0.5} fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="reps" stroke="oklch(0.78 0.22 245)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card">
          <div className="border-b border-border p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold"><Trophy className="h-5 w-5 text-accent" /> {L("Records by exercise", "Рекорды по упражнениям")}</h2>
          </div>
          {prs.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              {L("No records yet — log a workout to see your PRs.", "Пока пусто — запиши тренировку, чтобы увидеть рекорды.")}
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {prs.map((p) => (
                <li key={p.slug} className="flex items-center justify-between px-6 py-4">
                  <div>
                    <div className="text-sm font-semibold">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{new Date(p.at).toLocaleDateString()}</div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-right">
                      <div className="text-lg font-bold text-accent">{p.bestReps}</div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{L("reps", "повт")}</div>
                    </div>
                    {p.bestWeight > 0 && (
                      <div className="text-right">
                        <div className="text-lg font-bold">+{p.bestWeight} {L("kg", "кг")}</div>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{L("weight", "вес")}</div>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}

function weekOf(d: Date) {
  const onejan = new Date(d.getFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7);
}
