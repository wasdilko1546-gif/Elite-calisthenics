import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Zap, Flame, Award, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { runAchievementCheck } from "@/lib/achievements";
import { SKILLS, STEP_XP, DAILY_XP, dailyFor, rankFor, RANKS, type Lvl, type Difficulty } from "@/lib/athlete";

export const Route = createFileRoute("/_authenticated/progress")({
  head: () => ({
    meta: [
      { title: "Прогресс атлета — XP, ранги и навыки | Elite Calisthenics" },
      { name: "description", content: "XP, ранги, ежедневные задания и дорожная карта навыков калистеники." },
      { property: "og:title", content: "Прогресс атлета — Elite Calisthenics" },
      { property: "og:description", content: "XP, ранги, ежедневные задания и навыки." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProgressPage,
});

const LVL: Record<Lvl, [string, string]> = { b: ["Начальный", "Beginner"], i: ["Средний", "Intermediate"], a: ["Продвинутый", "Advanced"] };
const DIFF: Record<Difficulty, [string, string]> = { easy: ["Лёгкий", "Easy"], medium: ["Средний", "Medium"], hard: ["Сложный", "Hard"], recovery: ["Восстановление", "Recovery"] };

function ProgressPage() {
  const { lang } = useI18n();
  const ru = lang === "ru";
  const L = (r: string, e: string) => (ru ? r : e);
  const [xp, setXp] = useState<number | null>(null);
  const [steps, setSteps] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<{ day: string; challenge_id: string; difficulty: string; xp: number }[]>([]);
  const [badges, setBadges] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [skill, setSkill] = useState(SKILLS[0].id);
  const [error, setError] = useState<string | null>(null);
  const today = dailyFor(new Date());
  const todayStr = new Date().toISOString().slice(0, 10);

  const load = async () => {
    try {
      const [x, sp, dc, ua] = await Promise.all([
        supabase.rpc("get_my_athlete_xp"),
        supabase.from("skill_progress").select("step_id"),
        supabase.from("daily_challenge_completions").select("day,challenge_id,difficulty,xp").order("day", { ascending: false }).limit(30),
        supabase.from("user_achievements").select("id", { count: "exact", head: true }),
      ]);
      if (x.error) throw x.error;
      setXp((x.data as any)?.[0]?.total_xp ?? 0);
      setSteps(new Set((sp.data ?? []).map((r) => r.step_id)));
      setHistory(dc.data ?? []);
      setBadges(ua.count ?? 0);
      setError(null);
    } catch {
      setError(L("Не удалось загрузить прогресс. Попробуй обновить страницу.", "Could not load progress."));
    }
  };
  useEffect(() => { load(); }, []);

  const toggle = async (id: string) => {
    setBusy(id);
    const { error } = await supabase.rpc("toggle_skill_step", { _step_id: id });
    if (error) toast.error(L("Не удалось сохранить", "Could not save"));
    else await runAchievementCheck(lang);
    await load();
    setBusy(null);
  };

  const doneToday = history.find((h) => h.day === todayStr);
  const complete = async (d: Difficulty) => {
    setBusy("daily");
    const { data, error } = await supabase.rpc("complete_daily_challenge", { _difficulty: d });
    if (error) toast.error(L("Не удалось отметить задание", "Could not save"));
    else if (data) { toast.success(`+${data} XP`); await runAchievementCheck(lang); }
    await load();
    setBusy(null);
  };

  const r = rankFor(xp ?? 0);
  const cur = SKILLS.find((s) => s.id === skill)!;
  const total = 9;
  const doneIn = (id: string) => [...steps].filter((x) => x.startsWith(id + "-")).length;

  return (
    <SiteLayout>
      <PageHeader eyebrow={L("Прогресс", "Progress")} title={L("Прогресс атлета", "Athlete progress")}
        subtitle={L("XP, ранг, ежедневное задание и дорожная карта навыков. Тренируйся без боли и отдыхай, когда нужно.", "XP, rank, daily challenge and skills roadmap.")} />
      <section className="pb-24">
        <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
          {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">{error}</p>}

          <div className="rounded-2xl border border-border bg-card p-5">
            {xp === null ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">{L("Текущий ранг", "Current rank")}</p>
                    <p className="mt-1 text-2xl font-bold">{ru ? r.rank.ru : r.rank.en}</p>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <span className="inline-flex items-center gap-1"><Zap className="h-4 w-4 text-accent" /><b>{xp}</b> XP</span>
                    <Link to="/achievements" className="inline-flex items-center gap-1 hover:text-accent"><Award className="h-4 w-4 text-accent" /><b>{badges}</b> {L("значков", "badges")}</Link>
                  </div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full bg-gradient-primary transition-all duration-700" style={{ width: `${r.pct}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {r.next ? L(`До ранга «${r.next.ru}»: ${r.toNext} XP`, `${r.toNext} XP to ${r.next.en}`) : L("Максимальный ранг", "Max rank")}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {RANKS.map((k, i) => (
                    <span key={k.en} className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${i <= r.index ? "bg-accent/15 text-accent" : "bg-secondary text-muted-foreground"}`}>{ru ? k.ru : k.en} · {k.min}</span>
                  ))}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{L("XP: тренировка +20, неделя с тренировками +10, значок +30, шаг навыка +40/80/150, ежедневное задание +30–70. Каждая награда начисляется один раз.", "XP: workout +20, active week +10, badge +30, skill step +40/80/150, daily +30–70. Each reward once.")}</p>
              </>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2"><Flame className="h-5 w-5 text-accent" /><h2 className="text-lg font-bold">{L("Задание дня", "Daily challenge")}: {ru ? today.ru : today.en}</h2></div>
            <p className="mt-1 text-xs text-muted-foreground">{L("Выбери вариант по самочувствию. При боли остановись — вариант восстановления засчитывается так же.", "Pick by how you feel. Stop if it hurts.")}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(Object.keys(DAILY_XP) as Difficulty[]).map((d) => (
                <div key={d} className={`rounded-xl border p-4 ${doneToday?.difficulty === d ? "border-accent/50 bg-accent/5" : "border-border"}`}>
                  <div className="flex items-center justify-between text-xs font-semibold"><span>{DIFF[d][ru ? 0 : 1]}</span><span className="text-accent">+{DAILY_XP[d]} XP</span></div>
                  <p className="mt-2 text-sm">{today[d][ru ? 0 : 1]}</p>
                  <button disabled={!!doneToday || busy === "daily"} onClick={() => complete(d)}
                    className="mt-3 w-full rounded-full bg-gradient-primary px-3 py-2 text-xs font-bold text-primary-foreground disabled:opacity-40">
                    {doneToday?.difficulty === d ? L("Выполнено", "Done") : L("Отметить выполненным", "Mark done")}
                  </button>
                </div>
              ))}
            </div>
            {doneToday && <p className="mt-3 text-xs text-muted-foreground">{L("Сегодняшнее задание засчитано. Новое — завтра.", "Done for today.")}</p>}
            {history.length > 0 && (
              <details className="mt-4 text-sm"><summary className="cursor-pointer text-muted-foreground">{L("История заданий", "History")} ({history.length})</summary>
                <ul className="mt-2 space-y-1 text-xs">{history.map((h) => <li key={h.day}>{h.day} — {h.challenge_id} · {DIFF[h.difficulty as Difficulty]?.[ru ? 0 : 1]} · +{h.xp} XP</li>)}</ul>
              </details>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold">{L("Дорожная карта навыков", "Skills roadmap")}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {SKILLS.map((s) => (
                <button key={s.id} onClick={() => setSkill(s.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${skill === s.id ? "border-accent bg-accent/15 text-accent" : "border-border hover:bg-secondary"}`}>
                  {ru ? s.ru : s.en} {doneIn(s.id)}/{total}
                </button>
              ))}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-accent transition-all" style={{ width: `${(doneIn(cur.id) / total) * 100}%` }} /></div>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {(["b", "i", "a"] as Lvl[]).map((l) => (
                <div key={l}>
                  <p className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <span>{LVL[l][ru ? 0 : 1]} {"●".repeat(l === "b" ? 1 : l === "i" ? 2 : 3)}</span><span className="text-accent">+{STEP_XP[l]} XP</span>
                  </p>
                  <ul className="space-y-2">
                    {cur.levels[l].map((st) => {
                      const on = steps.has(st.id);
                      return (
                        <li key={st.id}>
                          <button onClick={() => toggle(st.id)} disabled={busy === st.id} aria-pressed={on}
                            className={`flex w-full items-start gap-2 rounded-xl border p-3 text-left transition ${on ? "border-accent/50 bg-accent/5" : "border-border hover:bg-secondary"}`}>
                            {busy === st.id ? <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" /> : on ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}
                            <span><span className="block text-sm font-semibold">{ru ? st.ru : st.en}</span><span className="block text-xs text-muted-foreground">{ru ? st.tipRu : st.tipEn}</span></span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">{L("XP за шаг начисляется один раз — повторная отметка его не добавляет. Темп у каждого свой, результат не гарантирован.", "Step XP is granted once. Progress pace varies.")}</p>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
