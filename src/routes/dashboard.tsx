import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, Calendar, Dumbbell, Flame, TrendingUp, Trophy, Coins, Sparkles, ArrowRight,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { achievementIcons, type Achievement } from "@/lib/achievements";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Calisthenics Pro" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

type Profile = {
  display_name: string | null;
  calists_balance: number;
  plan: string;
};

function startOfWeek(d = new Date()) {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7; // Monday=0
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - day);
  return x;
}
function startOfMonth(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(1);
  return x;
}

function DashboardPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);

  const [authed, setAuthed] = useState<boolean | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [weekWorkouts, setWeekWorkouts] = useState(0);
  const [monthWorkouts, setMonthWorkouts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [activeDays, setActiveDays] = useState<Set<string>>(new Set());
  const [chart, setChart] = useState<{ day: string; reps: number }[]>([]);
  const [seasonProgress, setSeasonProgress] = useState<{ points: number; goal: number; name: string } | null>(null);
  const [recent, setRecent] = useState<{ id: string; name: string | null; date: string; reps: number }[]>([]);
  const [recentBadges, setRecentBadges] = useState<{ id: string; def: Achievement | null; at: string }[]>([]);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setAuthed(false); return; }
    setAuthed(true);
    const uid = u.user.id;

    // Profile
    const { data: prof } = await supabase.from("profiles").select("display_name,calists_balance,plan").eq("user_id", uid).maybeSingle();
    if (prof) setProfile(prof as Profile);

    // Completed workouts
    const { data: wos } = await supabase.from("workouts").select("id,name,started_at,ended_at").eq("user_id", uid).not("ended_at", "is", null).order("started_at", { ascending: false });
    const workouts = (wos ?? []) as any[];
    setTotalWorkouts(workouts.length);
    const weekStart = startOfWeek().getTime();
    const monthStart = startOfMonth().getTime();
    setWeekWorkouts(workouts.filter((w) => new Date(w.started_at).getTime() >= weekStart).length);
    setMonthWorkouts(workouts.filter((w) => new Date(w.started_at).getTime() >= monthStart).length);

    // Streak — consecutive days back from today
    const days = new Set(workouts.map((w) => new Date(w.started_at).toISOString().slice(0, 10)));
    let s = 0;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      if (days.has(key)) s++;
      else if (i > 0) break;
    }
    setStreak(s);
    setActiveDays(days);

    // Chart — reps per day, last 14 days
    const { data: sets } = await supabase.from("workout_sets").select("reps,created_at").eq("user_id", uid).gte("created_at", new Date(Date.now() - 14 * 86400000).toISOString());
    const byDay = new Map<string, number>();
    ((sets ?? []) as any[]).forEach((s) => {
      const key = new Date(s.created_at).toISOString().slice(5, 10);
      byDay.set(key, (byDay.get(key) ?? 0) + s.reps);
    });
    const c: { day: string; reps: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = d.toISOString().slice(5, 10);
      c.push({ day: k, reps: byDay.get(k) ?? 0 });
    }
    setChart(c);

    // Recent workouts list (top 4) with rep totals
    const top4 = workouts.slice(0, 4);
    if (top4.length > 0) {
      const ids = top4.map((w) => w.id);
      const { data: rs } = await supabase.from("workout_sets").select("workout_id,reps").in("workout_id", ids);
      const reps: Record<string, number> = {};
      ((rs ?? []) as any[]).forEach((r) => { reps[r.workout_id] = (reps[r.workout_id] ?? 0) + r.reps; });
      setRecent(top4.map((w) => ({
        id: w.id,
        name: w.name,
        date: new Date(w.started_at).toLocaleDateString(),
        reps: reps[w.id] ?? 0,
      })));
    }

    // Active season progress
    const { data: szn } = await supabase.from("seasons").select("*").lte("starts_at", new Date().toISOString()).gte("ends_at", new Date().toISOString()).order("starts_at", { ascending: false }).limit(1).maybeSingle();
    if (szn) {
      const { data: sp } = await supabase.from("season_progress").select("points").eq("user_id", uid).eq("season_id", (szn as any).id).maybeSingle();
      setSeasonProgress({ name: (szn as any).name, points: (sp as any)?.points ?? 0, goal: (szn as any).point_goal });
    }

    // Recent achievements
    const { data: my } = await supabase.from("user_achievements" as any).select("achievement_id,unlocked_at").eq("user_id", uid).order("unlocked_at", { ascending: false }).limit(4);
    const list = ((my ?? []) as any[]);
    if (list.length > 0) {
      const { data: defs } = await supabase.from("achievements" as any).select("*").in("id", list.map((m) => m.achievement_id));
      const defMap: Record<string, Achievement> = {};
      ((defs ?? []) as any[]).forEach((d) => (defMap[d.id] = d));
      setRecentBadges(list.map((m) => ({ id: m.achievement_id, def: defMap[m.achievement_id] ?? null, at: m.unlocked_at })));
    }
  };

  useEffect(() => { load(); }, []);

  if (authed === false) {
    return (
      <SiteLayout>
        <section className="flex min-h-[70vh] items-center px-4 pt-32 text-center">
          <div className="mx-auto max-w-md">
            <Dumbbell className="mx-auto h-10 w-10 text-accent" />
            <h1 className="mt-4 text-2xl font-bold">{L("Sign in to see your dashboard", "Войди, чтобы увидеть дашборд")}</h1>
            <a href="/auth" className="mt-6 inline-flex rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background">
              {L("Sign in", "Войти")}
            </a>
          </div>
        </section>
      </SiteLayout>
    );
  }

  const stats = [
    { label: L("Total workouts", "Всего тренировок"), value: totalWorkouts, icon: Dumbbell },
    { label: L("This week", "За неделю"), value: weekWorkouts, icon: Calendar },
    { label: L("This month", "За месяц"), value: monthWorkouts, icon: TrendingUp },
    { label: L("Current streak", "Серия"), value: `${streak} ${L("d", "дн")}`, icon: Flame },
  ];

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Live stats", "Живая статистика")}
        title={`${L("Welcome back", "С возвращением")}, ${profile?.display_name ?? L("Athlete", "Атлет")}.`}
        subtitle={L("Real numbers from your sessions — updated the moment you finish a workout.", "Реальные числа из твоих сессий — обновляются сразу после тренировки.")}
      />
      <section className="pb-24">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          {/* Plan + Calists strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/30 bg-card p-4">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-accent" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{L("Your plan", "Тариф")}</p>
                <p className="text-lg font-bold">{(profile?.plan ?? "starter").toUpperCase()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-bold text-accent">
              <Coins className="h-4 w-4" />
              {profile?.calists_balance ?? 0} <span className="opacity-70">Calists</span>
            </div>
          </div>

          {/* Streak strip */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Flame className={`h-5 w-5 ${streak > 0 ? "text-accent" : "text-muted-foreground"}`} />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {L("Training streak", "Серия тренировок")}
                  </p>
                  <p className="text-lg font-bold">
                    {streak} {L(streak === 1 ? "day in a row" : "days in a row", "дн. подряд")}
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {streak > 0
                  ? L("Keep it alive — train today.", "Не разрывай серию — тренируйся сегодня.")
                  : L("Finish a workout to start a streak.", "Заверши тренировку, чтобы начать серию.")}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5" aria-label={L("Last 14 days", "Последние 14 дней")}>
              {Array.from({ length: 14 }).map((_, idx) => {
                const d = new Date();
                d.setDate(d.getDate() - (13 - idx));
                const key = d.toISOString().slice(0, 10);
                const on = activeDays.has(key);
                return (
                  <span
                    key={key}
                    title={`${key}${on ? " ✓" : ""}`}
                    className={`h-7 flex-1 min-w-[14px] rounded-md transition-colors ${
                      on ? "bg-accent shadow-[var(--shadow-glow-accent)]" : "bg-secondary"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.05 }} className="hover-lift rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
                  <s.icon className="h-4 w-4 text-accent" />
                </div>
                <p className="mt-3 text-3xl font-bold"><span className="text-gradient-primary">{s.value}</span></p>
              </motion.div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Chart */}
            <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{L("Reps · last 14 days", "Повторения · 14 дней")}</h2>
              <div className="mt-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ left: -20, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
                    <XAxis dataKey="day" stroke="oklch(1 0 0 / 0.4)" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="oklch(1 0 0 / 0.4)" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "oklch(0.19 0.02 253)", border: "1px solid oklch(1 0 0 / 0.16)", borderRadius: 12, fontSize: 12 }} />
                    <Bar dataKey="reps" fill="oklch(0.78 0.22 245)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Season + Recent badges */}
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-accent" />
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{L("Active season", "Активный сезон")}</h2>
                </div>
                {seasonProgress ? (
                  <>
                    <p className="mt-3 text-base font-bold">{seasonProgress.name}</p>
                    <div className="mt-3 mb-1 flex justify-between text-xs">
                      <span>{seasonProgress.points} / {seasonProgress.goal}</span>
                      <span className="text-muted-foreground">{Math.min(100, Math.round((seasonProgress.points / seasonProgress.goal) * 100))}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div className="h-full bg-[var(--gradient-primary)]" style={{ width: `${Math.min(100, (seasonProgress.points / seasonProgress.goal) * 100)}%` }} />
                    </div>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">{L("No active season.", "Сейчас нет активного сезона.")}</p>
                )}
                <a href="/app" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  {L("Open seasons", "Открыть сезоны")} <ArrowRight className="h-3 w-3" />
                </a>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{L("Recent badges", "Последние награды")}</h2>
                </div>
                {recentBadges.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">{L("Train to unlock your first badge.", "Тренируйся, чтобы открыть первый значок.")}</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {recentBadges.map((b) => {
                      const Icon = b.def ? (achievementIcons[b.def.icon] ?? Trophy) : Trophy;
                      const name = b.def ? (lang === "ru" ? b.def.name_ru : b.def.name_en) : b.id;
                      return (
                        <li key={b.id} className="flex items-center gap-3 text-sm">
                          <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--gradient-primary)] text-primary-foreground">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <span className="font-medium">{name}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <a href="/achievements" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  {L("All achievements", "Все достижения")} <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Recent activity */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{L("Recent workouts", "Последние тренировки")}</h2>
            {recent.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">{L("No workouts yet. Start one from the Train tab.", "Тренировок пока нет. Начни во вкладке «Тренировка».")}</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {recent.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 py-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-background text-accent">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{r.name ?? L("Workout", "Тренировка")}</p>
                      <p className="text-xs text-muted-foreground">{r.date}</p>
                    </div>
                    <span className="text-sm font-bold text-accent">{r.reps} {L("reps", "повт")}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
