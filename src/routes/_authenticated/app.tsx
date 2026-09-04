import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Dumbbell, Heart, Trophy, Sparkles, Plus, Check, Coins, Flame, Bed, Apple, Activity, Battery,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { type PlanTier } from "@/lib/plans";
import { exercises } from "@/data/training";
import { exerciseRu } from "@/data/exercises.ru";
import { toast } from "sonner";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { OnboardingDialog } from "@/components/onboarding/OnboardingDialog";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({
    meta: [
      { title: "Training App — Elite Calisthenics" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AppPage,
});

type Tab = "train" | "recovery" | "seasons" | "plan";

type Profile = {
  user_id: string;
  display_name: string | null;
  calists_balance: number;
  plan: string;
  plan_expires_at: string | null;
  trial_used?: boolean | null;
  trial_ends_at?: string | null;
  active_program_text?: string | null;
  active_program_name?: string | null;
  goal_progress?: number | null;
  user_goal?: string | null;
};

function AppPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [tab, setTab] = useState<Tab>("train");
  const [profile, setProfile] = useState<Profile | null>(null);

  const loadProfile = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase.from("profiles").select("*").eq("user_id", u.user.id).maybeSingle();
    if (data) setProfile(data as Profile);
  };

  useEffect(() => { loadProfile(); }, []);

  const tabs: { id: Tab; icon: any; label: string }[] = [
    { id: "train", icon: Dumbbell, label: L("Train", "Тренировка") },
    { id: "recovery", icon: Heart, label: L("Recovery", "Восстановление") },
    { id: "seasons", icon: Trophy, label: L("Seasons", "Сезоны") },
    { id: "plan", icon: Sparkles, label: L("Plan", "Тариф") },
  ];

  return (
    <SiteLayout>
      <OnboardingDialog onDone={loadProfile} />
      <PageHeader
        eyebrow={L("Your dashboard", "Твой кабинет")}
        title={profile?.display_name ?? L("Athlete", "Атлет")}
        subtitle={L("Train, recover, climb the season ladder.", "Тренируйся, восстанавливайся, поднимайся в сезоне.")}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Status strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-accent/15 px-3 py-1 font-bold uppercase tracking-wider text-accent">
              {profile?.plan?.toUpperCase() ?? "STARTER"}
            </span>
            {profile?.plan_expires_at && (
              <span className="text-muted-foreground">
                {L("until", "до")} {new Date(profile.plan_expires_at).toLocaleDateString()}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent">
            <Coins className="h-3.5 w-3.5" />
            {profile?.calists_balance ?? 0}
            <span className="text-[10px] font-medium opacity-70">Calists</span>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="sticky top-20 z-30 mt-4 flex gap-1 overflow-x-auto rounded-full border border-border bg-background/80 p-1 backdrop-blur-md">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        <main className="py-8">
          {tab === "train" && <TrainTab onChange={loadProfile} profile={profile} />}
          {tab === "recovery" && <RecoveryTab />}
          {tab === "seasons" && <SeasonsTab />}
          {tab === "plan" && <PlanTab profile={profile} onChange={loadProfile} />}
        </main>
      </div>
    </SiteLayout>
  );
}

/* ---------- TRAIN ---------- */

type WorkoutRow = { id: string; name: string | null; started_at: string; ended_at: string | null };
type SetRow = { id: string; exercise_slug: string; reps: number; weight: number | null; rest_seconds: number | null; order_index: number };

function TrainTab({ onChange, profile }: { onChange: () => void; profile: Profile | null }) {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [workout, setWorkout] = useState<WorkoutRow | null>(null);
  const [sets, setSets] = useState<SetRow[]>([]);
  const [recent, setRecent] = useState<WorkoutRow[]>([]);
  const [exSlug, setExSlug] = useState(exercises[0].slug);
  const [reps, setReps] = useState(8);

  const loadActive = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data: active } = await supabase.from("workouts").select("*").eq("user_id", u.user.id).is("ended_at", null).order("started_at", { ascending: false }).limit(1).maybeSingle();
    setWorkout(active as WorkoutRow | null);
    if (active) {
      const { data: s } = await supabase.from("workout_sets").select("*").eq("workout_id", (active as any).id).order("order_index");
      setSets((s ?? []) as SetRow[]);
    } else {
      setSets([]);
    }
    const { data: r } = await supabase.from("workouts").select("*").eq("user_id", u.user.id).not("ended_at", "is", null).order("started_at", { ascending: false }).limit(5);
    setRecent((r ?? []) as WorkoutRow[]);
  };
  useEffect(() => { loadActive(); }, []);

  const startWorkout = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data, error } = await supabase.from("workouts").insert({ user_id: u.user.id, name: L("Bar session", "Турник") }).select().single();
    if (error) return toast.error(error.message);
    setWorkout(data as WorkoutRow);
    setSets([]);
  };

  const addSet = async () => {
    if (!workout) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data, error } = await supabase.from("workout_sets").insert({
      workout_id: workout.id, user_id: u.user.id, exercise_slug: exSlug, reps, order_index: sets.length,
    }).select().single();
    if (error) return toast.error(error.message);
    setSets([...sets, data as SetRow]);
  };

  const finish = async () => {
    if (!workout) return;
    const { data, error } = await supabase.rpc("complete_workout", { _workout_id: workout.id });
    if (error) return toast.error(error.message);
    toast.success(L(`Workout complete! +${data} Calists`, `Тренировка завершена! +${data} Calists`));
    setWorkout(null); setSets([]);
    onChange();
    loadActive();
    // Unlock any achievements the user now qualifies for
    const { runAchievementCheck } = await import("@/lib/achievements");
    runAchievementCheck(L("en", "ru") as "en" | "ru");
  };

  const exitWorkout = async () => {
    if (!workout) return;
    if (!confirm(L("Exit without saving? Your sets in this session will be discarded and no Calists awarded.",
                   "Выйти без сохранения? Подходы будут удалены, Calists не начислятся."))) return;
    await supabase.from("workout_sets").delete().eq("workout_id", workout.id);
    await supabase.from("workouts").delete().eq("id", workout.id);
    setWorkout(null); setSets([]);
    toast.info(L("Workout discarded", "Тренировка отменена"));
    loadActive();
  };

  const totalReps = sets.reduce((a, s) => a + s.reps, 0);

  return (
    <div className="space-y-6">
      {profile?.active_program_text && (
        <div className="rounded-2xl border border-accent/40 bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-accent">{L("Active program", "Активная программа")}</div>
              <div className="mt-1 truncate text-sm font-bold">{profile.active_program_name ?? L("My program", "Моя программа")}</div>
            </div>
            <a href="/level-test" className="shrink-0 rounded-full border border-border-strong px-3 py-1.5 text-xs font-semibold hover:bg-secondary">
              {L("Retake test", "Пройти тест")}
            </a>
          </div>
          <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-background p-3 text-xs">{profile.active_program_text}</pre>
        </div>
      )}
      {!profile?.active_program_text && (
        <a href="/level-test" className="block rounded-2xl border border-dashed border-accent/50 bg-card p-4 text-center text-sm font-semibold text-accent hover:bg-accent/5">
          {L("Take the 60-second level test → get a personal program", "Пройди 60-сек тест уровня → получи персональную программу")}
        </a>
      )}
      {!workout ? (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-border bg-card p-8 text-center">
          <Dumbbell className="mx-auto h-10 w-10 text-accent" />
          <h2 className="mt-4 text-2xl font-bold">{L("Ready to train?", "Готов тренироваться?")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{L("Start a session, log your sets, earn Calists.", "Начни сессию, записывай подходы, зарабатывай Calists.")}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button onClick={startWorkout} className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow-primary)]">
              <Plus className="h-4 w-4" /> {L("Start workout", "Начать тренировку")}
            </button>
            <a href="/programs" className="inline-flex items-center gap-2 rounded-full border border-border-strong px-6 py-3 text-sm font-semibold hover:bg-secondary">
              {L("View programs", "Посмотреть программу")}
            </a>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-primary/30 bg-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-wider text-accent">{L("Active session", "Идёт тренировка")}</div>
                <div className="mt-1 text-lg font-bold">{sets.length} {L("sets", "подходов")} · {totalReps} {L("reps", "повторений")}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={exitWorkout} className="rounded-full border border-border-strong px-3 py-2 text-xs font-semibold hover:bg-secondary">
                  {L("Exit", "Выйти")}
                </button>
                <button onClick={finish} className="rounded-full bg-accent px-4 py-2 text-xs font-bold text-accent-foreground">
                  {L("Finish", "Завершить")}
                </button>
              </div>
            </div>
          </div>



          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="text-sm font-semibold">{L("Add set", "Добавить подход")}</div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]">
              <select value={exSlug} onChange={(e) => setExSlug(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
                {exercises.map((e) => <option key={e.slug} value={e.slug}>{lang === "ru" ? exerciseRu[e.slug]?.name ?? e.name : e.name}</option>)}
              </select>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={50}
                value={reps}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, "").slice(0, 2);
                  setReps(raw === "" ? 0 : Math.min(50, parseInt(raw, 10)));
                }}
                className="w-24 rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
              />

              <button onClick={addSet} className="rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-background">
                <Plus className="inline h-4 w-4" /> {L("Add", "Добавить")}
              </button>
            </div>
          </div>

          {sets.length > 0 && (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {sets.map((s, i) => {
                const ex = exercises.find((e) => e.slug === s.exercise_slug);
                return (
                  <li key={s.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <div className="text-sm font-medium">{i + 1}. {ex ? (lang === "ru" ? exerciseRu[ex.slug]?.name ?? ex.name : ex.name) : s.exercise_slug}</div>
                    </div>
                    <div className="text-sm font-bold text-accent">{s.reps} {L("reps", "повт")}</div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {recent.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {L("Recent workouts", "Последние тренировки")}
          </h3>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{r.name || L("Workout", "Тренировка")}</span>
                <span className="text-xs text-muted-foreground">{new Date(r.started_at).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ---------- RECOVERY ---------- */

function RecoveryTab() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const today = new Date().toISOString().slice(0, 10);
  const [sleep, setSleep] = useState(8);
  const [nutrition, setNutrition] = useState(3);
  const [wellbeing, setWellbeing] = useState(3);
  const [fatigue, setFatigue] = useState(3);
  const [notes, setNotes] = useState("");
  const [recent, setRecent] = useState<any[]>([]);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data: existing } = await supabase.from("recovery_logs").select("*").eq("user_id", u.user.id).eq("log_date", today).maybeSingle();
    if (existing) {
      setSleep(Number(existing.sleep_hours ?? 8));
      setNutrition(existing.nutrition_score ?? 3);
      setWellbeing(existing.wellbeing ?? 3);
      setFatigue(existing.muscle_fatigue ?? 3);
      setNotes(existing.notes ?? "");
    }
    const { data: r } = await supabase.from("recovery_logs").select("*").eq("user_id", u.user.id).order("log_date", { ascending: false }).limit(7);
    setRecent(r ?? []);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("recovery_logs").upsert({
      user_id: u.user.id, log_date: today,
      sleep_hours: sleep, nutrition_score: nutrition, wellbeing, muscle_fatigue: fatigue, notes,
    }, { onConflict: "user_id,log_date" });
    if (error) return toast.error(error.message);
    toast.success(L("Saved", "Сохранено"));
    load();
  };

  const Slider = ({ icon: Icon, label, value, set, min = 1, max = 5, step = 1, suffix = "" }: any) => (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium"><Icon className="h-4 w-4 text-accent" /> {label}</span>
        <span className="font-bold text-accent">{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(parseFloat(e.target.value))} className="w-full accent-[oklch(0.78_0.22_245)]" />
    </div>
  );

  const score = Math.round(
    ((sleep / 9) * 25 + (nutrition / 5) * 25 + (wellbeing / 5) * 25 + ((6 - fatigue) / 5) * 25)
  );
  const scoreLabel = score >= 80 ? L("Excellent", "Отлично") : score >= 60 ? L("Good", "Хорошо") : score >= 40 ? L("Fair", "Средне") : L("Recover", "Восстанавливайся");

  const tips = [
    L("Aim for 7–9 hours of sleep — recovery happens at night.", "Цель: 7–9 ч сна — восстановление идёт ночью."),
    L("Protein at every meal: 1.6–2 g per kg of bodyweight per day.", "Белок в каждый приём: 1.6–2 г на кг веса в день."),
    L("Active rest beats lying still — walk, stretch, mobilize.", "Активный отдых лучше лежания — ходьба, растяжка, мобильность."),
    L("If fatigue ≥ 4 two days in a row, swap a session for mobility.", "Если усталость ≥ 4 два дня подряд — замени тренировку на мобильность."),
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">{L("Today's recovery", "Восстановление сегодня")}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{today}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-accent">{score}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{scoreLabel}</div>
          </div>
        </div>
        <div className="mt-6 space-y-5">
          <Slider icon={Bed} label={L("Sleep", "Сон")} value={sleep} set={setSleep} min={0} max={12} step={0.5} suffix={L("h", " ч")} />
          <Slider icon={Apple} label={L("Nutrition", "Питание")} value={nutrition} set={setNutrition} suffix="/5" />
          <Slider icon={Activity} label={L("Wellbeing", "Самочувствие")} value={wellbeing} set={setWellbeing} suffix="/5" />
          <Slider icon={Battery} label={L("Muscle fatigue", "Усталость мышц")} value={fatigue} set={setFatigue} suffix="/5" />
        </div>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={L("Notes…", "Заметки…")} className="mt-5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" rows={2} />
        <button onClick={save} className="mt-5 w-full rounded-full bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          {L("Save log", "Сохранить")}
        </button>
      </div>

      <div className="rounded-2xl border border-accent/30 bg-card p-5">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
          <Heart className="h-3.5 w-3.5" /> {L("Recovery tips", "Советы")}
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-foreground/90">
          {tips.map((t) => <li key={t} className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />{t}</li>)}
        </ul>
      </div>

      {recent.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{L("Last 7 days", "Последние 7 дней")}</h3>
          <ul className="mt-3 divide-y divide-border">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2 text-xs">
                <span>{r.log_date}</span>
                <span className="text-muted-foreground">{L("Sleep", "Сон")} {r.sleep_hours}{L("h", " ч")} · {L("Well", "Самоч")} {r.wellbeing}/5</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}


/* ---------- SEASONS + ACHIEVEMENTS ---------- */

function SeasonsTab() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [seasons, setSeasons] = useState<any[]>([]);
  const [progress, setProgress] = useState<Record<string, any>>({});
  const [achievements, setAchievements] = useState<any[]>([]);
  const [unlocked, setUnlocked] = useState<Record<string, string>>({});
  const [resetting, setResetting] = useState(false);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (u.user) await supabase.rpc("sync_season_progress" as any);
    const { data: s } = await supabase.from("seasons").select("*").order("starts_at", { ascending: false });
    setSeasons(s ?? []);
    const { data: defs } = await supabase.from("achievements" as any).select("*").order("calists_reward", { ascending: true });
    setAchievements((defs ?? []) as any[]);
    if (u.user) {
      const { data: p } = await supabase.from("season_progress").select("*").eq("user_id", u.user.id);
      const map: Record<string, any> = {};
      (p ?? []).forEach((row: any) => { map[row.season_id] = row; });
      setProgress(map);
      const { data: my } = await supabase.from("user_achievements" as any).select("achievement_id,unlocked_at").eq("user_id", u.user.id);
      const m: Record<string, string> = {};
      ((my ?? []) as any[]).forEach((r) => (m[r.achievement_id] = r.unlocked_at));
      setUnlocked(m);
    }
  };
  useEffect(() => { load(); }, []);

  const claim = async (seasonId: string, reward: number) => {
    const { error } = await supabase.rpc("claim_season_reward" as any, { _season_id: seasonId });
    if (error) return toast.error(error.message);
    toast.success(L(`Claimed +${reward} Calists!`, `Получено +${reward} Calists!`));
    load();
  };

  const checkAchievements = async () => {
    const { runAchievementCheck } = await import("@/lib/achievements");
    await runAchievementCheck(lang);
    load();
  };

  const resetCycle = async () => {
    setResetting(true);
    const { error } = await supabase.rpc("reset_achievements_cycle" as any);
    setResetting(false);
    if (error) return toast.error(error.message);
    toast.success(L("New cycle started! Earn them all again.", "Новый цикл! Зарабатывай их заново."));
    load();
  };

  const unlockedCount = Object.keys(unlocked).length;
  const allUnlocked = achievements.length > 0 && unlockedCount === achievements.length;

  return (
    <div className="space-y-8">
      {/* SEASONS */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">{L("Seasons", "Сезоны")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{L("Earn points (1 per rep). Hit the goal — claim Calists.", "Зарабатывай очки (1 за повторение). Дойди до цели — забери Calists.")}</p>
          </div>
          <button onClick={load} className="rounded-full border border-border-strong px-3 py-1.5 text-xs font-semibold hover:bg-secondary">
            {L("Refresh points", "Обновить очки")}
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {seasons.map((s) => {
            const p = progress[s.id];
            const pts = p?.points ?? 0;
            const pct = Math.min(100, Math.round((pts / s.point_goal) * 100));
            const done = pts >= s.point_goal;
            const claimed = p?.reward_claimed;
            const now = new Date();
            const active = new Date(s.starts_at) <= now && new Date(s.ends_at) > now;
            const upcoming = new Date(s.starts_at) > now;
            return (
              <div key={s.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold">{lang === "ru" ? (s.name_ru ?? s.name) : s.name}</h3>
                      {active && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">{L("LIVE", "ИДЁТ")}</span>}
                      {upcoming && <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{L("SOON", "СКОРО")}</span>}
                      {!active && !upcoming && <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{L("ENDED", "ЗАВЕРШЁН")}</span>}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{lang === "ru" ? (s.description_ru ?? s.description) : s.description}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {new Date(s.starts_at).toISOString().slice(0, 10)} — {new Date(s.ends_at).toISOString().slice(0, 10)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-sm font-bold text-accent"><Coins className="h-3.5 w-3.5" />{s.reward_calists}</div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs">
                    <span>{pts} / {s.point_goal}</span>
                    <span className="text-muted-foreground">{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full bg-gradient-primary transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                {done && !claimed && (
                  <button onClick={() => claim(s.id, s.reward_calists)} className="mt-4 w-full rounded-full bg-accent px-4 py-2 text-sm font-bold text-accent-foreground">
                    {L("Claim reward", "Забрать награду")}
                  </button>
                )}
                {claimed && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-accent">
                    <Check className="h-4 w-4" /> {L("Claimed", "Получено")}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ACHIEVEMENTS */}
      <div>
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold">{L("Achievements", "Достижения")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-bold text-accent">{unlockedCount}</span>
              <span className="text-muted-foreground"> / {achievements.length}</span>
              {" — "}{L("unlocked this cycle", "получено в этом цикле")}
            </p>
          </div>
          <button onClick={checkAchievements} className="rounded-full border border-border-strong px-3 py-1.5 text-xs font-semibold hover:bg-secondary">
            {L("Check progress", "Проверить")}
          </button>
        </div>

        {allUnlocked && (
          <div className="mt-4 rounded-2xl border border-accent/40 bg-accent/5 p-5 text-center">
            <Trophy className="mx-auto h-8 w-8 text-accent" />
            <h3 className="mt-2 font-bold">{L("Cycle complete!", "Цикл завершён!")}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {L("You earned every badge. Start a new cycle to chase them all again.", "Ты собрал все значки. Начни новый цикл — заработай их снова.")}
            </p>
            <button
              onClick={resetCycle}
              disabled={resetting}
              className="mt-4 rounded-full bg-gradient-primary px-5 py-2 text-xs font-bold text-primary-foreground disabled:opacity-50"
            >
              {resetting ? L("Resetting…", "Сбрасываю…") : L("Start new cycle", "Начать новый цикл")}
            </button>
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {achievements.map((a) => {
            const isUnlocked = !!unlocked[a.id];
            return (
              <div key={a.id} className={`rounded-2xl border p-4 ${isUnlocked ? "border-accent/40 bg-card" : "border-border bg-card/40 opacity-70"}`}>
                <div className="flex items-start gap-3">
                  <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${isUnlocked ? "bg-gradient-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                    <Trophy className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold">{lang === "ru" ? a.name_ru : a.name_en}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">{lang === "ru" ? a.description_ru : a.description_en}</p>
                    {a.calists_reward > 0 && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">
                        <Coins className="h-3 w-3" />+{a.calists_reward}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- PLAN ---------- */

import { CALISTS_PLANS as _P, ELITE_CONTACT, usdToUzs, type BillingPeriod } from "@/lib/plans";
import { fmtNum } from "@/lib/titles";
import { CheckoutDialog } from "@/components/site/CheckoutDialog";

function PlanTab({ profile, onChange }: { profile: Profile | null; onChange: () => void }) {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [period, setPeriod] = useState<BillingPeriod>("1m");
  const [checkout, setCheckout] = useState<"pro" | "elite" | null>(null);

  const isEliteActive =
    profile?.plan === "elite" &&
    profile?.plan_expires_at &&
    new Date(profile.plan_expires_at) > new Date();

  const purchase = async (plan: "pro" | "elite") => {
    const { error } = await supabase.rpc("purchase_plan" as any, { _plan: plan, _period: period });
    if (error) return toast.error(error.message);
    toast.success(L(`${plan.toUpperCase()} activated!`, `Тариф ${plan.toUpperCase()} активирован!`));
    onChange();
    const { runAchievementCheck } = await import("@/lib/achievements");
    runAchievementCheck(lang);
  };

  const startTrial = async () => {
    const { error } = await supabase.rpc("start_trial" as any);
    if (error) return toast.error(error.message);
    toast.success(L("7-day Pro trial activated!", "Пробный Pro на 7 дней активирован!"));
    onChange();
  };

  const periods: { id: BillingPeriod; label: string; badge?: string }[] = [
    { id: "1m", label: L("1 month", "1 месяц") },
    { id: "6m", label: L("6 months", "6 месяцев"), badge: "-15%" },
    { id: "12m", label: L("12 months", "12 месяцев"), badge: "-30%" },
  ];

  const plans: {
    id: PlanTier;
    name: string;
    desc: string;
    perks: string[];
  }[] = [
    {
      id: "starter",
      name: "Starter",
      desc: L("Foundation. Free forever.", "База. Бесплатно навсегда."),
      perks: [
        L("Training tracker", "Трекер тренировок"),
        L("Exercise library", "Библиотека упражнений"),
        L("Calendar & streaks", "Календарь и серии"),
        L("Global leaderboards", "Мировые рейтинги"),
        L("Seasons", "Сезоны"),
      ],
    },
    {
      id: "pro",
      name: "Pro",
      desc: L("Adaptive coaching & AI.", "Адаптивная программа и AI."),
      perks: [
        L("All training programs", "Все программы"),
        L("AI Coach chat", "Чат с AI-тренером"),
        L("Full exercise library", "Полная библиотека упражнений"),
        L("Advanced analytics & PRs", "Аналитика и личные рекорды"),
      ],
    },
    {
      id: "elite",
      name: "Elite",
      desc: L("1-on-1 human coaching.", "Личный тренер 1-на-1."),
      perks: [
        L("Everything in Pro", "Всё из Pro"),
        L("Recovery tracking", "Отслеживание восстановления"),
        L("Nutrition plan", "План питания"),
        L("1-on-1 coach (Telegram)", "Личный тренер (Telegram)"),
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Balance & current plan */}
      <div className="rounded-3xl border border-accent/30 bg-card p-6 text-center">
        <Coins className="mx-auto h-8 w-8 text-accent" />
        <div className="mt-2 text-3xl font-bold">
          {profile?.calists_balance?.toLocaleString() ?? 0}{" "}
          <span className="text-sm font-medium text-muted-foreground">Calists</span>
        </div>
        <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
          {L("Current plan", "Текущий тариф")}:{" "}
          <span className="font-bold text-foreground">{profile?.plan?.toUpperCase()}</span>
          {profile?.plan_expires_at && (
            <>
              {" "}· {L("until", "до")}{" "}
              {new Date(profile.plan_expires_at).toLocaleDateString()}
            </>
          )}
        </div>
        {!profile?.trial_used && profile?.plan === "starter" && (
          <button
            onClick={startTrial}
            className="mt-4 rounded-full bg-gradient-primary px-5 py-2 text-xs font-bold text-primary-foreground"
          >
            {L("Start 7-day Pro trial (free)", "Активировать 7 дней Pro бесплатно")}
          </button>
        )}
      </div>

      {/* Elite contact — only visible when Elite is active */}
      {isEliteActive && (
        <div className="rounded-3xl border border-accent/60 bg-gradient-primary/10 p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <Sparkles className="h-4 w-4" /> {L("Your 1-on-1 coach", "Твой личный тренер")}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {L(
              "You're on Elite — message the coach directly. Response within 24h.",
              "Тариф Elite активен — пиши тренеру напрямую. Ответ в течение 24 ч.",
            )}
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a
              href={ELITE_CONTACT.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-primary px-5 py-3 text-sm font-bold text-primary-foreground"
            >
              Telegram · @{ELITE_CONTACT.telegram}
            </a>
            <a
              href={ELITE_CONTACT.phoneHref}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border-strong px-5 py-3 text-sm font-semibold hover:bg-secondary"
            >
              {ELITE_CONTACT.phone}
            </a>
          </div>
        </div>
      )}

      {/* Period selector */}
      <div className="flex justify-center">
        <div className="inline-flex gap-1 rounded-full border border-border bg-card p-1">
          {periods.map((pd) => (
            <button
              key={pd.id}
              onClick={() => setPeriod(pd.id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                period === pd.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {pd.label}
              {pd.badge && (
                <span className="rounded-full bg-accent/20 px-1.5 py-0.5 text-[9px] font-bold text-accent">{pd.badge}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Plans grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const cfg = p.id !== "starter" ? _P[p.id as "pro" | "elite"][period] : null;
          const isCurrent = profile?.plan === p.id;
          const canAfford = cfg ? (profile?.calists_balance ?? 0) >= cfg.calists : true;
          return (
            <div
              key={p.id}
              className={`flex flex-col rounded-2xl border p-6 ${
                p.id === "pro" ? "border-primary/40 shadow-[var(--shadow-glow-primary)]" : "border-border"
              } bg-card`}
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{p.name}</h3>
              <p className="mt-2 text-xs text-muted-foreground">{p.desc}</p>
              {cfg ? (
                <div className="mt-4">
                  <div className="flex items-baseline gap-1 text-2xl font-bold text-accent">
                    <Coins className="h-5 w-5" />
                    {cfg.calists.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {L("for", "за")} {cfg.days} {L("days", "дней")} · ${cfg.usd} ·{" "}
                    {usdToUzs(cfg.usd).toLocaleString("ru-RU")} UZS
                  </div>
                </div>
              ) : (
                <div className="mt-4 text-2xl font-bold">{L("Free", "Бесплатно")}</div>
              )}
              <ul className="mt-5 flex-1 space-y-2 text-xs">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    {perk}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <div className="mt-5 rounded-full border border-border py-2 text-center text-xs font-semibold text-muted-foreground">
                  {L("Current plan", "Текущий")}
                </div>
              ) : p.id === "starter" ? null : (
                <div className="mt-5 space-y-2">
                  <button
                    onClick={() => setCheckout(p.id as "pro" | "elite")}
                    className="w-full rounded-full bg-gradient-primary px-4 py-2.5 text-xs font-bold text-primary-foreground"
                  >
                    {L(`Pay ${fmtNum(usdToUzs(cfg!.usd))} UZS via Click`, `Оплатить ${fmtNum(usdToUzs(cfg!.usd))} UZS через Click`)}
                  </button>
                  <button
                    disabled={!canAfford}
                    onClick={() => purchase(p.id as "pro" | "elite")}
                    className="w-full rounded-full border border-border-strong px-4 py-2.5 text-xs font-semibold hover:bg-secondary disabled:opacity-40"
                  >
                    {canAfford
                      ? L(`Unlock for ${fmtNum(cfg!.calists)} Calists`, `Открыть за ${fmtNum(cfg!.calists)} Calists`)
                      : L("Not enough Calists", "Недостаточно Calists")}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 text-xs text-muted-foreground">
        <Flame className="mb-2 h-4 w-4 text-accent" />
        {L(
          "Earn Calists by completing workouts (1 rep = 1 Calist, min 10 per session), claiming season rewards and sharing the app. Trial gives 7 days of Pro at no cost.",
          "Получай Calists за тренировки (1 повт = 1 Calist, минимум 10 за сессию), награды сезонов и репосты. Пробный период — 7 дней Pro бесплатно.",
        )}
      </div>

      {checkout && (
        <CheckoutDialog
          open
          onOpenChange={(v) => !v && setCheckout(null)}
          plan={checkout}
          period={period}
        />
      )}
    </div>
  );
}
