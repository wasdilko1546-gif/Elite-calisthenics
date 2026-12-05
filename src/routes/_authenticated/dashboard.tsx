import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Activity, ArrowRight, Award, CalendarDays, Check, Crown, Dumbbell, Flame, Heart, LockKeyhole, RefreshCw, Target, TrendingUp, Trophy, Zap } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { getAthleteDashboard } from "@/lib/dashboard.functions";
import { rankFor, SKILLS } from "@/lib/athlete";
import { exercises } from "@/data/training";
import { exerciseRu } from "@/data/exercises.ru";
import { useI18n } from "@/i18n/i18n";

const dashboardQuery = (userId: string) => queryOptions({
  queryKey: ["athlete-dashboard", userId], queryFn: () => getAthleteDashboard(),
  staleTime: 0, gcTime: 0, retry: 1,
});

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery(context.user.id)),
  head: () => ({ meta: [
    { title: "Обзор атлета Pro — Elite Calisthenics" },
    { name: "description", content: "Личный обзор тренировок, рекордов, навыков, восстановления и целей для атлетов Pro и Elite." },
    { property: "og:title", content: "Обзор атлета Pro — Elite Calisthenics" },
    { property: "og:description", content: "Твой тренировочный прогресс, рекорды и ближайшие цели в одном месте." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  pendingComponent: DashboardPending,
  errorComponent: DashboardError,
  notFoundComponent: DashboardNotFound,
  component: DashboardPage,
});

function DashboardPending() {
  return <SiteLayout><main aria-busy="true" aria-label="Загрузка обзора" className="mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6"><Skeleton className="h-10 w-64" /><div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}</div><Skeleton className="mt-10 h-72 w-full" /></main></SiteLayout>;
}

function DashboardError() {
  const router = useRouter();
  const { lang } = useI18n();
  return <SiteLayout><main className="mx-auto max-w-xl px-4 pb-24 pt-40 text-center"><Activity className="mx-auto size-10 text-muted-foreground" /><h1 className="mt-5 text-2xl font-bold">{lang === "ru" ? "Обзор не загрузился" : "Overview unavailable"}</h1><p role="alert" className="mt-3 text-sm text-muted-foreground">{lang === "ru" ? "Проверь подключение и попробуй ещё раз. Твои записи сохранены." : "Check your connection and try again. Your logs are saved."}</p><Button className="mt-6" onClick={() => router.invalidate()}><RefreshCw />{lang === "ru" ? "Попробовать снова" : "Try again"}</Button></main></SiteLayout>;
}

function DashboardNotFound() {
  return <SiteLayout><main className="mx-auto max-w-xl px-4 pb-24 pt-40"><h1 className="text-2xl font-bold">Обзор не найден</h1><Button asChild className="mt-6"><Link to="/app">К тренировкам</Link></Button></main></SiteLayout>;
}

function LockedDashboard() {
  const { lang } = useI18n();
  const L = (r: string, e: string) => lang === "ru" ? r : e;
  return <SiteLayout><main className="mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
    <span className="inline-flex items-center gap-2 text-xs font-semibold text-accent"><Crown className="size-4" />{L("КАБИНЕТ АТЛЕТА · PRO", "ATHLETE OVERVIEW · PRO")}</span>
    <LockKeyhole className="mt-8 size-12 text-primary" />
    <h1 className="mt-5 max-w-2xl text-3xl font-bold sm:text-5xl">{L("Твой прогресс. Вся картина.", "Your progress. The full picture.")}</h1>
    <p className="mt-5 max-w-xl text-base text-muted-foreground">{L("Обзор атлета доступен с действующим тарифом Pro или Elite.", "Athlete overview requires an active Pro or Elite plan.")}</p>
    <Button asChild size="lg" className="mt-7"><Link to="/" hash="pricing"><Crown />{L("Перейти на Pro", "Upgrade to Pro")}<ArrowRight /></Link></Button>
    <div className="mt-12 grid gap-8 border-y border-border py-8 sm:grid-cols-3">
      {[
        { icon: TrendingUp, title: L("Тренировки и регулярность", "Training & consistency"), text: L("История и объём по неделям и месяцам.", "History and weekly and monthly volume.") },
        { icon: Trophy, title: L("Рекорды и навыки", "Records & skills"), text: L("Лучшие подходы, шаги навыков и ближайшие цели.", "Best sets, skill steps and next milestones.") },
        { icon: Heart, title: L("Восстановление", "Recovery"), text: L("Последняя запись о сне, самочувствии и усталости.", "Your latest sleep, wellbeing and fatigue log.") },
      ].map((item) => <div key={item.title}><item.icon className="size-5 text-accent" /><h2 className="mt-3 text-base font-semibold">{item.title}</h2><p className="mt-2 text-sm text-muted-foreground">{item.text}</p></div>)}
    </div>
    <Button asChild variant="link" className="mt-5 px-0"><Link to="/app">{L("Вернуться к тренировкам", "Back to training")}<ArrowRight /></Link></Button>
  </main></SiteLayout>;
}

function DashboardPage() {
  const { user } = Route.useRouteContext();
  const query = useSuspenseQuery(dashboardQuery(user.id));
  const queryClient = useQueryClient();
  const { lang } = useI18n();
  const L = (r: string, e: string) => lang === "ru" ? r : e;
  const [period, setPeriod] = useState("weekly");
  const [metric, setMetric] = useState("workouts");
  const [historyLimit, setHistoryLimit] = useState(5);
  const result = query.data;
  const expiresAt = result.access === "allowed" ? result.data.profile?.plan_expires_at : null;
  useEffect(() => {
    if (!expiresAt) return;
    const delay = new Date(expiresAt).getTime() - Date.now();
    if (delay > 2_147_483_000) return;
    const timer = setTimeout(() => { void queryClient.invalidateQueries({ queryKey: ["athlete-dashboard", user.id] }); }, Math.max(0, delay + 100));
    return () => clearTimeout(timer);
  }, [expiresAt, queryClient, user.id]);
  if (result.access === "locked") return <LockedDashboard />;
  const d = result.data;
  const rank = rankFor(d.xp);
  const locale = lang === "ru" ? "ru-RU" : "en-GB";
  const fmt = (n: number) => n.toLocaleString(locale);
  const date = (iso: string, monthOnly = false) => new Date(iso).toLocaleDateString(locale, { timeZone: "UTC", ...(monthOnly ? { month: "short", year: "2-digit" } as const : { day: "numeric", month: "short" } as const) });
  const exerciseName = (slug: string) => lang === "ru" ? exerciseRu[slug]?.name ?? L("Другое упражнение", "Other exercise") : exercises.find((e) => e.slug === slug)?.name ?? "Other exercise";
  const chartData = (period === "weekly" ? d.weeks : d.months).map((b) => ({ ...b, label: date(b.key, period === "monthly") }));
  const goal = d.profile?.user_goal ?? d.profile?.goal;
  const goalNames: Record<string, [string, string]> = { "first-pullup": ["Первое подтягивание", "First pull-up"], strength: ["Общая сила", "General strength"], muscle: ["Набрать массу", "Build muscle"], skills: ["Освоить элементы", "Master skills"] };
  const goalName = goal ? goalNames[goal]?.[lang === "ru" ? 0 : 1] ?? goal : L("Цель пока не выбрана", "No goal selected yet");
  const startedSkill = d.skills.find((s) => s.done > 0 && s.done < s.total);
  const nextSkill = startedSkill ? SKILLS.find((s) => s.id === startedSkill.id) : null;
  const nextStep = nextSkill ? [...nextSkill.levels.b, ...nextSkill.levels.i, ...nextSkill.levels.a].find((s) => s.id === startedSkill?.nextStepId) : null;
  const dynamicRecords = d.records.filter((r) => !r.hold);
  const holds = d.records.filter((r) => r.hold);
  const stats = [
    { label: L("Всего тренировок", "Total workouts"), value: fmt(d.totalWorkouts), detail: L("Завершённые сессии", "Completed sessions"), icon: Dumbbell },
    { label: L("За эту неделю", "This week"), value: fmt(d.weekWorkouts), detail: L(`${d.monthWorkouts} за текущий месяц`, `${d.monthWorkouts} this month`), icon: CalendarDays },
    { label: L("Чистые подтягивания", "Strict pull-ups"), value: d.maxPullups === null ? "—" : fmt(d.maxPullups), detail: L("Лучший записанный подход", "Best logged set"), icon: Trophy },
    { label: L("Отжимания", "Push-ups"), value: d.maxPushups === null ? "—" : fmt(d.maxPushups), detail: L("Лучший записанный подход", "Best logged set"), icon: TrendingUp },
  ];

  return <SiteLayout><main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 sm:pt-36 lg:px-8">
    <header className="flex flex-wrap items-end justify-between gap-5">
      <div><p className="flex items-center gap-2 text-xs font-semibold text-accent"><Crown className="size-4" />{L("КАБИНЕТ АТЛЕТА", "ATHLETE OVERVIEW")} · {result.plan.toUpperCase()}</p><h1 className="mt-3 text-3xl font-bold sm:text-4xl">{L("Твой обзор", "Your overview")}{d.profile?.display_name ? `, ${d.profile.display_name}` : ""}</h1><p className="mt-2 text-sm text-muted-foreground">Elite Calisthenics · {date(d.updatedAt)}</p></div>
      <div className="flex gap-2"><Button variant="outline" size="icon" title={L("Обновить обзор", "Refresh overview")} aria-label={L("Обновить обзор", "Refresh overview")} disabled={query.isFetching} onClick={() => query.refetch()}><RefreshCw className={query.isFetching ? "animate-spin" : ""} /></Button><Button asChild><Link to="/app"><Dumbbell />{L("К тренировке", "Train")}<ArrowRight /></Link></Button></div>
    </header>
    {query.isRefetchError && <p role="alert" className="mt-5 border-l-2 border-destructive py-2 pl-3 text-sm text-destructive">{L("Не удалось обновить обзор. Показаны последние загруженные данные.", "Could not refresh. Showing the last loaded data.")}</p>}

    <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map((s) => <div key={s.label} className="min-w-0 rounded-lg border border-border bg-card p-4 sm:p-5"><div className="flex items-start justify-between gap-2"><p className="text-xs text-muted-foreground">{s.label}</p><s.icon className="size-4 shrink-0 text-primary" /></div><p className="mt-4 text-3xl font-bold tabular-nums">{s.value}</p><p className="mt-2 text-[11px] text-muted-foreground">{s.detail}</p></div>)}</div>

    <section className="mt-8 grid gap-6 border-y border-border py-6 lg:grid-cols-[1.2fr_1fr]">
      <div><div className="flex items-center justify-between gap-4"><div><p className="text-xs text-muted-foreground">{L("Текущий ранг", "Current rank")}</p><h2 className="mt-1 text-xl font-bold">{lang === "ru" ? rank.rank.ru : rank.rank.en}</h2></div><span className="flex items-center gap-2 text-xl font-bold text-accent"><Zap className="size-5" />{fmt(d.xp)} <span className="text-sm">XP</span></span></div><Progress className="mt-4 h-2" value={rank.pct} aria-label={L("Прогресс до следующего ранга", "Progress to next rank")} /><p className="mt-2 text-xs text-muted-foreground">{rank.next ? L(`До ранга «${rank.next.ru}» — ${fmt(rank.toNext)} XP`, `${fmt(rank.toNext)} XP to ${rank.next.en}`) : L("Максимальный ранг", "Maximum rank")}</p></div>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-3 lg:border-l lg:border-border lg:pl-6"><Link to="/achievements" className="flex items-center gap-2 text-sm hover:text-accent"><Award className="size-4 text-accent" /><b>{fmt(d.badges)}</b>{L("значков", "badges")}</Link><Link to="/progress" className="flex items-center gap-2 text-sm hover:text-accent"><Check className="size-4 text-accent" /><b>{fmt(d.dailyCompleted)}</b>{L("заданий", "challenges")}</Link><Button asChild variant="link" className="px-0"><Link to="/progress">{L("Мой прогресс", "My progress")}<ArrowRight /></Link></Button></div>
    </section>

    <div className="mt-9 grid gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <section className="min-w-0"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">{L("Активность", "Activity")}</h2><Tabs value={period} onValueChange={setPeriod}><TabsList><TabsTrigger value="weekly">{L("Недели", "Weeks")}</TabsTrigger><TabsTrigger value="monthly">{L("Месяцы", "Months")}</TabsTrigger></TabsList></Tabs></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><Tabs value={metric} onValueChange={setMetric}><TabsList><TabsTrigger value="workouts">{L("Тренировки", "Workouts")}</TabsTrigger><TabsTrigger value="reps">{L("Повторения", "Repetitions")}</TabsTrigger></TabsList></Tabs><span className="text-xs text-muted-foreground">{period === "weekly" ? L("8 недель", "8 weeks") : L("6 месяцев", "6 months")}</span></div>
        <ChartContainer className="mt-5 h-60 w-full aspect-auto" config={{ workouts: { label: L("Тренировки", "Workouts"), color: "var(--primary)" }, reps: { label: L("Повторения", "Repetitions"), color: "var(--accent)" } }}>
          <BarChart accessibilityLayer data={chartData} margin={{ left: -25, right: 8 }}><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={10} fontSize={11} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} /><ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={(_, payload) => payload[0]?.payload?.label ?? ""} />} /><Bar dataKey={metric} fill={metric === "workouts" ? "var(--color-workouts)" : "var(--color-reps)"} radius={[4, 4, 0, 0]} maxBarSize={42} isAnimationActive={false} /></BarChart>
        </ChartContainer>
        {d.totalWorkouts === 0 && <p className="mt-2 text-sm text-muted-foreground">{L("Пока нет завершённых тренировок.", "No completed workouts yet.")}</p>}
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground"><span>{L("Всего повторений", "Total repetitions")}: <b className="text-foreground">{fmt(d.totalReps)}</b></span><span>{L("Удержания не входят в объём повторений", "Holds excluded from repetition volume")}</span></div>
        <div className="mt-7 border-t border-border pt-5"><div className="flex flex-wrap justify-between gap-3"><h3 className="text-sm font-semibold">{L("Регулярность · 28 дней", "Consistency · 28 days")}</h3><span className="text-xs text-muted-foreground">{d.activeDays28}/28 {L("дней с тренировками", "training days")}</span></div><div className="mt-4 grid grid-cols-14 gap-1.5" aria-label={L("Дни тренировок за последние 28 дней", "Training days over the past 28 days")}>{d.days.map((day) => <span key={day.key} title={`${date(day.key)} · ${day.active ? L("Тренировка", "Trained") : L("Без тренировки", "No workout")}`} className={`aspect-square rounded-sm ${day.active ? "bg-accent" : "bg-secondary"}`} />)}</div><p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Flame className="size-4 text-accent" />{L(`Текущая серия: ${d.streak} дн.`, `Current streak: ${d.streak} days`)} · {L("Дни отдыха — часть тренировочного процесса.", "Rest is part of training.")}</p></div>
      </section>

      <div className="space-y-7 lg:border-l lg:border-border lg:pl-7">
        <section><h2 className="flex items-center gap-2 text-lg font-bold"><Target className="size-5 text-accent" />{L("Твоя следующая цель", "Your next goal")}</h2><p className="mt-4 text-base font-semibold">{goalName}</p>{d.profile?.active_program_name && <p className="mt-2 text-xs text-muted-foreground">{d.profile.active_program_name}</p>}{nextStep && <div className="mt-4 border-l-2 border-primary pl-3"><p className="text-xs text-muted-foreground">{L("Ближайший шаг навыка", "Next skill step")}</p><p className="mt-1 text-sm">{lang === "ru" ? nextStep.ru : nextStep.en}</p></div>}<Button asChild variant="link" className="mt-3 px-0"><Link to={goal ? "/progress" : "/profile"}>{goal ? L("Открыть прогресс", "Open progress") : L("Выбрать цель", "Choose a goal")}<ArrowRight /></Link></Button></section>
        <section className="border-t border-border pt-6"><h2 className="flex items-center gap-2 text-base font-bold"><CalendarDays className="size-4 text-primary" />{L("Ближайшая тренировка", "Next workout")}</h2>{d.nextWorkout ? <><p className="mt-3 text-sm font-semibold">{d.nextWorkout.title}</p><p className="mt-1 text-xs text-muted-foreground">{date(d.nextWorkout.plan_date)}{d.nextWorkout.plan_time ? ` · ${d.nextWorkout.plan_time.slice(0, 5)}` : ""}</p></> : <p className="mt-3 text-sm text-muted-foreground">{L("В календаре пока нет запланированных тренировок.", "No upcoming workouts scheduled.")}</p>}<Button asChild variant="link" className="mt-2 px-0"><Link to="/calendar">{L("Открыть календарь", "Open calendar")}<ArrowRight /></Link></Button></section>
        <section className="border-t border-border pt-6"><h2 className="flex items-center gap-2 text-base font-bold"><Heart className="size-4 text-accent" />{L("Восстановление", "Recovery")}</h2>{d.recovery ? <><p className="mt-2 text-xs text-muted-foreground">{L("Последняя запись", "Latest log")} · {date(d.recovery.log_date)}</p><dl className="mt-4 grid grid-cols-2 gap-4">{[
          [L("Сон", "Sleep"), d.recovery.sleep_hours === null ? "—" : `${d.recovery.sleep_hours} ${L("ч", "h")}`],
          [L("Самочувствие", "Wellbeing"), d.recovery.wellbeing === null ? "—" : `${d.recovery.wellbeing}/5`],
          [L("Усталость мышц", "Muscle fatigue"), d.recovery.muscle_fatigue === null ? "—" : `${d.recovery.muscle_fatigue}/5`],
          [L("Питание", "Nutrition"), d.recovery.nutrition_score === null ? "—" : `${d.recovery.nutrition_score}/5`],
        ].map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-lg font-semibold">{value}</dd></div>)}</dl></> : <p className="mt-3 text-sm text-muted-foreground">{L("Записей о восстановлении пока нет.", "No recovery logs yet.")}</p>}<Button asChild variant="link" className="mt-3 px-0"><Link to="/app">{L("Записать восстановление", "Log recovery")}<ArrowRight /></Link></Button></section>
      </div>
    </div>

    <section className="mt-10 border-t border-border pt-7"><div className="flex items-center justify-between gap-4"><h2 className="text-lg font-bold">{L("Навыки и этапы", "Skills & milestones")}</h2><Button asChild variant="link" className="px-0"><Link to="/progress">{L("Все шаги", "All steps")}<ArrowRight /></Link></Button></div><div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">{d.skills.map((s) => { const def = SKILLS.find((k) => k.id === s.id); return <Link key={s.id} to="/progress" className="group"><div className="flex justify-between gap-3 text-sm"><span className="font-medium group-hover:text-accent">{lang === "ru" ? def?.ru : def?.en}</span><span className="text-xs text-muted-foreground">{s.done}/{s.total}</span></div><Progress className="mt-3 h-1.5" value={s.done / s.total * 100} aria-label={lang === "ru" ? def?.ru : def?.en} /></Link>; })}</div></section>

    <div className="mt-10 grid gap-10 border-t border-border pt-7 lg:grid-cols-2">
      <section><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{L("Личные рекорды", "Personal records")}</h2><Button asChild variant="link" className="px-0"><Link to="/records">{L("Все рекорды", "All records")}<ArrowRight /></Link></Button></div>{dynamicRecords.length ? <ul className="mt-3 divide-y divide-border">{dynamicRecords.slice(0, 5).map((r) => <li key={r.slug} className="flex items-center justify-between gap-4 py-3"><div><p className="text-sm font-medium">{exerciseName(r.slug)}</p><p className="mt-1 text-xs text-muted-foreground">{date(r.at)}</p></div><div className="shrink-0 text-right"><p className="text-lg font-bold text-accent">{r.best} <span className="text-xs font-normal">{L("повт.", "reps")}</span></p>{r.weight > 0 && <p className="text-xs text-muted-foreground">{L("Макс. доп. вес", "Max added weight")}: {r.weight} {L("кг", "kg")}</p>}</div></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">{L("Рекорды появятся после завершённой тренировки с подходами.", "Records appear after a completed workout with logged sets.")}</p>}
        <h3 className="mt-6 text-sm font-semibold">{L("Статические удержания", "Static holds")}</h3>{holds.length ? <><ul className="mt-2 divide-y divide-border">{holds.slice(0, 4).map((r) => <li key={r.slug} className="flex justify-between gap-3 py-2 text-sm"><span>{exerciseName(r.slug)}</span><span className="shrink-0 font-semibold">{r.best} {L("ед. записи", "logged units")}</span></li>)}</ul><p className="mt-2 text-xs text-muted-foreground">{L("В старых записях удержаний длительность отдельно не сохранялась; эти значения не обозначают подтверждённые секунды.", "Legacy hold logs do not store duration separately; these values are not confirmed seconds.")}</p></> : <p className="mt-2 text-sm text-muted-foreground">{L("Удержания пока не записаны.", "No holds logged yet.")}</p>}
      </section>
      <section><h2 className="text-lg font-bold">{L("История тренировок", "Training history")}</h2>{d.history.length ? <><ul className="mt-3 divide-y divide-border">{d.history.slice(0, historyLimit).map((w) => <li key={w.id} className="flex items-start gap-3 py-3"><Dumbbell className="mt-1 size-4 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold">{w.name ?? L("Тренировка", "Workout")}</p><p className="mt-1 text-xs text-muted-foreground">{date(w.started_at)} · {w.sets} {L("подходов", "sets")} · {w.reps} {L("повт.", "reps")}{w.holds > 0 ? ` · ${w.holds} ${L("удержаний", "holds")}` : ""}</p></div><span className="shrink-0 text-xs text-muted-foreground">{w.minutes} {L("мин", "min")}</span></li>)}</ul>{historyLimit < d.history.length && <Button variant="outline" className="mt-4" onClick={() => setHistoryLimit((v) => v + 5)}>{L("Показать ещё", "Show more")}</Button>}<p className="mt-3 text-xs text-muted-foreground">{L(`Последние ${Math.min(historyLimit, d.history.length)} из ${fmt(d.totalWorkouts)} тренировок`, `Latest ${Math.min(historyLimit, d.history.length)} of ${fmt(d.totalWorkouts)} workouts`)}</p></> : <div className="mt-4"><p className="text-sm text-muted-foreground">{L("Твоя первая тренировка ещё впереди.", "Your first workout is still ahead.")}</p><Button asChild variant="link" className="mt-2 px-0"><Link to="/app">{L("Начать тренировку", "Start a workout")}<ArrowRight /></Link></Button></div>}</section>
    </div>
  </main></SiteLayout>;
}