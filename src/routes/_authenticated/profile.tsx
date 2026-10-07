import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LogOut, Save, User as UserIcon, Coins, Trophy, Dumbbell } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { titleFor, titleName, nextTitle, strengthProgress, strengthTitleName, strengthRequirement, fmtNum, type StrengthProgress } from "@/lib/titles";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Профиль — Elite Calisthenics" },
      { name: "description", content: "Профиль атлета, статистика тренировок и результаты Cali Quiz." },
      { property: "og:title", content: "Профиль — Elite Calisthenics" },
      { property: "og:description", content: "Профиль атлета, статистика тренировок и результаты Cali Quiz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

function numOrNull(v: string, max: number): number | null {
  const n = Math.round(Number(v));
  if (!v.trim() || !Number.isFinite(n) || n <= 0) return null;
  return Math.min(n, max);
}

function ProfilePage() {
  const { lang } = useI18n();
  const navigate = useNavigate();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [email, setEmail] = useState<string>("");
  const [name, setName] = useState("");
  const [level, setLevel] = useState("");
  const [goal, setGoal] = useState("");
  const [plan, setPlan] = useState("starter");
  const [balance, setBalance] = useState(0);
  const [stats, setStats] = useState({ workouts: 0, reps: 0, achievements: 0 });
  const [strength, setStrength] = useState<StrengthProgress[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [body, setBody] = useState({ age: "", height_cm: "", weight_kg: "", max_pullups: "", max_dips: "", max_pushups: "" });
  const [saving, setSaving] = useState(false);
  const [quizStats, setQuizStats] = useState<{ total_xp: number; quiz_completed: number; correct_answers: number; total_answers: number; quiz_rank: number } | null>(null);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    setEmail(u.user.email ?? "");
    setUserId(u.user.id);
    const { data: p } = await supabase.from("profiles").select("*").eq("user_id", u.user.id).maybeSingle();
    if (p) {
      setName(p.display_name ?? "");
      setLevel((p as any).level ?? "");
      setGoal((p as any).goal ?? "");
      setPlan(p.plan ?? "starter");
      setBalance(p.calists_balance ?? 0);
      const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
      setBody({
        age: s((p as any).age),
        height_cm: s((p as any).height_cm),
        weight_kg: s((p as any).weight_kg),
        max_pullups: s((p as any).max_pullups),
        max_dips: s((p as any).max_dips),
        max_pushups: s((p as any).max_pushups),
      });
    }
    const [w, s, a] = await Promise.all([
      supabase.from("workouts").select("id", { count: "exact", head: true }).eq("user_id", u.user.id).not("ended_at", "is", null),
      supabase.from("workout_sets").select("reps").eq("user_id", u.user.id),
      supabase.from("user_achievements").select("id", { count: "exact", head: true }).eq("user_id", u.user.id),
    ]);
    setStats({
      workouts: w.count ?? 0,
      reps: (s.data ?? []).reduce((acc: number, row: any) => acc + (row.reps ?? 0), 0),
      achievements: a.count ?? 0,
    });
    const { data: allSets } = await supabase
      .from("workout_sets")
      .select("exercise_slug,reps")
      .eq("user_id", u.user.id);
    setStrength(strengthProgress((allSets ?? []) as any[]));
    const { data: quiz } = await supabase.rpc("get_my_cali_quiz_stats");
    setQuizStats(quiz?.[0] ?? null);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("profiles").update({
      display_name: name, level, goal, onboarded: true,
      age: numOrNull(body.age, 100),
      height_cm: numOrNull(body.height_cm, 250),
      weight_kg: numOrNull(body.weight_kg, 300),
      max_pullups: numOrNull(body.max_pullups, 100),
      max_dips: numOrNull(body.max_dips, 200),
      max_pushups: numOrNull(body.max_pushups, 300),
    }).eq("user_id", u.user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(L("Profile saved", "Профиль сохранён"));
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const levels = [
    { v: "beginner", l: L("Beginner — 0 pull-ups", "Начинающий — 0 подтягиваний") },
    { v: "intermediate", l: L("Intermediate — 5+ pull-ups", "Средний — 5+ подтягиваний") },
    { v: "advanced", l: L("Advanced — 10+ + skills", "Продвинутый — 10+ и элементы") },
  ];
  const goals = [
    { v: "first-pullup", l: L("First pull-up", "Первое подтягивание") },
    { v: "strength", l: L("Build strength", "Набрать силу") },
    { v: "muscle", l: L("Gain muscle", "Набрать массу") },
    { v: "skills", l: L("Master skills (lever, muscle-up)", "Освоить элементы (левер, выход)") },
  ];

  return (
    <SiteLayout>
      <PageHeader eyebrow={L("Account", "Аккаунт")} title={L("Your profile", "Ваш профиль")} />
      <div className="mx-auto max-w-3xl space-y-6 px-4 pb-24 sm:px-6 lg:px-8">
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Dumbbell, label: L("Workouts", "Тренировок"), value: stats.workouts },
            { icon: Coins, label: "Calists", value: balance },
            { icon: Trophy, label: L("Badges", "Награды"), value: stats.achievements },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-border bg-card p-4 text-center">
              <s.icon className="mx-auto h-4 w-4 text-accent" />
              <div className="mt-2 text-xl font-bold">{s.value}</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>

        <section className="border-y border-border py-6">
          <div className="flex items-center justify-between gap-4"><h2 className="text-lg font-bold">Cali Quiz</h2><Link to="/cali-quiz/leaderboard" className="text-xs font-semibold text-accent hover:underline">Рейтинг Quiz →</Link></div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: "XP", value: quizStats?.total_xp ?? 0 },
              { label: "Пройдено Quiz", value: quizStats?.quiz_completed ?? 0 },
              { label: "Верных ответов", value: quizStats?.correct_answers ?? 0 },
              { label: "Точность", value: quizStats?.total_answers ? `${Math.round(quizStats.correct_answers / quizStats.total_answers * 100)}%` : "0%" },
              { label: "Место", value: quizStats?.quiz_rank ? `#${quizStats.quiz_rank}` : "—" },
            ].map((item) => <div key={item.label} className="rounded-lg border border-border bg-card p-3 text-center"><div className="text-xl font-bold text-accent">{item.value}</div><div className="mt-1 text-[11px] text-muted-foreground">{item.label}</div></div>)}
          </div>
        </section>

        {/* TITLES */}
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">{L("Your titles", "Ваши титулы")}</h2>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${titleFor(balance).className}`}>
              {titleName(titleFor(balance), lang)}
            </span>
          </div>
          {nextTitle(balance) && (
            <p className="mt-2 text-xs text-muted-foreground">
              {L("Next rank", "Следующий ранг")}: <strong className="text-foreground">{titleName(nextTitle(balance)!, lang)}</strong>{" "}
              — {fmtNum(balance)} / {fmtNum(nextTitle(balance)!.min)} Calists
            </p>
          )}

          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {L("Strength titles", "Силовые титулы")}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {strength.map((s) => (
              <div
                key={s.title.id}
                className={`rounded-2xl border p-3 ${s.earned ? "border-accent/40 bg-card" : "border-border bg-card/40"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${s.earned ? s.title.className : "border-border text-muted-foreground/60"}`}>
                    {strengthTitleName(s.title, lang)}
                  </span>
                  <span className="shrink-0 text-[11px] font-mono text-muted-foreground">
                    {s.best} / {s.title.target} {lang === "ru" ? s.title.unitRu : s.title.unitEn}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">{strengthRequirement(s.title, lang)}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full ${s.earned ? "bg-gradient-accent" : "bg-gradient-primary"}`}
                    style={{ width: `${Math.min(100, (s.best / s.title.target) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>



        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-primary">
              <UserIcon className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <div className="font-bold">{name || L("Athlete", "Атлет")}</div>
              <div className="text-xs text-muted-foreground">{email}</div>
              <div className="mt-1 inline-flex rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase text-accent">{plan}</div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{L("Display name", "Имя")}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{L("Experience level", "Уровень")}</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
                <option value="">—</option>
                {levels.map((l) => <option key={l.v} value={l.v}>{l.l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{L("Primary goal", "Главная цель")}</label>
              <select value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
                <option value="">—</option>
                {goals.map((g) => <option key={g.v} value={g.v}>{g.l}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([
                { k: "age", l: L("Age", "Возраст"), max: 100 },
                { k: "height_cm", l: L("Height, cm", "Рост, см"), max: 250 },
                { k: "weight_kg", l: L("Weight, kg", "Вес, кг"), max: 300 },
                { k: "max_pullups", l: L("Pull-ups", "Подтягивания"), max: 100 },
                { k: "max_dips", l: L("Dips", "Брусья"), max: 200 },
                { k: "max_pushups", l: L("Push-ups", "Отжимания"), max: 300 },
              ] as const).map((f) => (
                <div key={f.k}>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{f.l}</label>
                  <input
                    type="number"
                    min={0}
                    max={f.max}
                    value={body[f.k]}
                    onChange={(e) => setBody((b) => ({ ...b, [f.k]: e.target.value }))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {userId && (
            <a
              href={`/athletes/${userId}`}
              className="mt-4 inline-flex text-xs font-semibold text-accent underline"
            >
              {L("View my public profile", "Посмотреть мой публичный профиль")}
            </a>
          )}



          <div className="mt-6 flex gap-3">
            <button onClick={save} disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50">
              <Save className="h-4 w-4" /> {saving ? L("Saving…", "Сохраняем…") : L("Save", "Сохранить")}
            </button>
            <button onClick={logout} className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold hover:bg-secondary">
              <LogOut className="h-4 w-4" /> {L("Sign out", "Выйти")}
            </button>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
