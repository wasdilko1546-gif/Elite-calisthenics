import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Zap, Users, Target, CheckCircle2, Crown } from "lucide-react";
import { TITLES, titleFor, titleName, nextTitle, fmtNum } from "@/lib/titles";
import { DuelsSection } from "@/components/site/DuelsSection";

export const Route = createFileRoute("/challenges")({
  head: () => ({
    meta: [
      { title: "Challenges & Leaderboards — Elite Calisthenics" },
      { name: "description", content: "Join community challenges, earn athlete titles and climb the global calisthenics leaderboard." },
      { property: "og:title", content: "Challenges & Leaderboards — Elite Calisthenics" },
      { property: "og:description", content: "Weekly calisthenics challenges, athlete titles and global ranking." },
    ],
    links: [{ rel: "canonical", href: "/challenges" }],
  }),
  component: ChallengesPage,
});

type Challenge = {
  slug: string;
  en: string;
  ru: string;
  reward: number;
  icon: typeof Trophy;
  target: number;
  /** unit label */
  unitEn: string;
  unitRu: string;
  days: number;
  /** which exercise slugs count */
  match: (slug: string) => boolean;
  /** best single set instead of a sum */
  mode?: "sum" | "best";
};

const CHALLENGES: Challenge[] = [
  {
    slug: "100-pulls-week",
    en: "100 pull-ups in a week",
    ru: "100 подтягиваний за неделю",
    reward: 200,
    icon: Trophy,
    target: 100,
    unitEn: "reps",
    unitRu: "повт.",
    days: 7,
    match: (s) => s.includes("pull-up") || s === "muscle-up",
  },
  {
    slug: "1000-pushups-month",
    en: "1000 push-ups in a month",
    ru: "1000 отжиманий за месяц",
    reward: 400,
    icon: Zap,
    target: 1000,
    unitEn: "reps",
    unitRu: "повт.",
    days: 30,
    match: (s) => s.includes("push-up") || s.includes("dip"),
  },
  {
    slug: "60s-dead-hang",
    en: "60-second dead hang",
    ru: "Вис 60 секунд",
    reward: 150,
    icon: Target,
    target: 60,
    unitEn: "sec",
    unitRu: "сек",
    days: 30,
    match: (s) => s === "dead-hang" || s === "fingertip-hang",
    mode: "best",
  },
  {
    slug: "muscle-up-2026",
    en: "Land your first muscle-up",
    ru: "Первый выход силой",
    reward: 500,
    icon: Trophy,
    target: 1,
    unitEn: "rep",
    unitRu: "повт.",
    days: 365,
    match: (s) => s === "muscle-up",
    mode: "best",
  },
];

type Row = { user_id: string; total: number; display_name: string | null };
type SetRow = { exercise_slug: string; reps: number; created_at: string };

function ChallengesPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [board, setBoard] = useState<Row[]>([]);
  const [scope, setScope] = useState<"global" | "local">("global");
  const [sets, setSets] = useState<SetRow[]>([]);
  const [myCalists, setMyCalists] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const { data: profs } = await supabase
        .from("profiles")
        .select("user_id, display_name, calists_balance")
        .order("calists_balance", { ascending: false })
        .limit(50);
      const rows = ((profs ?? []) as any[]).map((p) => ({
        user_id: p.user_id,
        total: p.calists_balance ?? 0,
        display_name: p.display_name,
      }));
      setBoard(rows);

      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      setMyCalists(rows.find((r) => r.user_id === u.user!.id)?.total ?? 0);
      const since = new Date(Date.now() - 365 * 864e5).toISOString();
      const { data: s } = await supabase
        .from("workout_sets")
        .select("exercise_slug,reps,created_at")
        .eq("user_id", u.user.id)
        .gte("created_at", since);
      setSets((s ?? []) as SetRow[]);
    })();
  }, []);

  const progressFor = (c: Challenge) => {
    const cutoff = Date.now() - c.days * 864e5;
    const rel = sets.filter((s) => c.match(s.exercise_slug) && new Date(s.created_at).getTime() >= cutoff);
    if (rel.length === 0) return 0;
    return c.mode === "best"
      ? Math.max(...rel.map((s) => s.reps ?? 0))
      : rel.reduce((a, s) => a + (s.reps ?? 0), 0);
  };

  const shown = scope === "global" ? board : board.slice(0, 10);
  const myTitle = myCalists !== null ? titleFor(myCalists) : null;
  const upcoming = myCalists !== null ? nextTitle(myCalists) : null;

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Community", "Сообщество")}
        title={L("Challenges & Leaderboard", "Вызовы и рейтинг")}
        subtitle={L("Join a challenge, earn titles, climb the ranks.", "Прими вызов, получай титулы, поднимайся в рейтинге.")}
      />
      <div className="mx-auto max-w-5xl space-y-10 px-4 pb-20 sm:px-6 lg:px-8">
        {myTitle && (
          <section className="enter-up rounded-3xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {L("Your title", "Твой титул")}
                </p>
                <p className="mt-2 inline-flex items-center gap-2">
                  <Crown className="h-5 w-5 text-accent" />
                  <span className={`rounded-full border px-3 py-1 text-sm font-bold ${myTitle.className}`}>
                    {titleName(myTitle, lang)}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {L("Balance", "Баланс")}
                </p>
                <p className="mt-1 text-xl font-bold text-accent">
                  {fmtNum(myCalists ?? 0)} Calists
                </p>
              </div>
            </div>
            {upcoming && (
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {L("Next title", "Следующий титул")}: <strong className="text-foreground">{titleName(upcoming, lang)}</strong>
                  </span>
                  <span>
                    {fmtNum(myCalists ?? 0)} / {fmtNum(upcoming.min)}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-gradient-primary transition-[width] duration-700"
                    style={{ width: `${Math.min(100, ((myCalists ?? 0) / upcoming.min) * 100)}%` }}
                  />
                </div>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {TITLES.map((t) => (
                <span
                  key={t.id}
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    (myCalists ?? 0) >= t.min ? t.className : "border-border text-muted-foreground/40"
                  }`}
                >
                  {titleName(t, lang)}
                </span>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Trophy className="h-5 w-5 text-accent" /> {L("Active challenges", "Активные вызовы")}
          </h2>
          <div className="enter-stagger mt-4 grid gap-3 sm:grid-cols-2">
            {CHALLENGES.map((c) => {
              const value = progressFor(c);
              const pct = Math.min(100, (value / c.target) * 100);
              const done = value >= c.target;
              return (
                <div
                  key={c.slug}
                  className={`hover-lift flex items-start gap-3 rounded-2xl border bg-card p-5 ${
                    done ? "border-accent/50" : "border-border"
                  }`}
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
                    {done ? <CheckCircle2 className="h-5 w-5" /> : <c.icon className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{lang === "ru" ? c.ru : c.en}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {L("Reward:", "Награда:")}{" "}
                      <span className="font-bold text-accent">+{c.reward} Calists</span>
                    </p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className={`h-full rounded-full transition-[width] duration-700 ${
                          done ? "bg-gradient-accent" : "bg-gradient-primary"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {fmtNum(value)} / {fmtNum(c.target)}{" "}
                      {L(c.unitEn, c.unitRu)}
                      {done && (
                        <span className="ml-2 font-bold text-accent">
                          {L("Completed!", "Выполнено!")}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {L(
              "Progress is calculated from your logged sets in the training tab.",
              "Прогресс считается по твоим подходам, записанным на вкладке тренировки.",
            )}
          </p>
        </section>

        <DuelsSection />

        <section>
          <div className="flex items-end justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Users className="h-5 w-5 text-accent" /> {L("Leaderboard", "Рейтинг")}
            </h2>
            <div className="inline-flex rounded-full border border-border bg-card p-1">
              {(["global", "local"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setScope(s)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${scope === s ? "bg-foreground text-background" : "text-muted-foreground"}`}
                >
                  {s === "global" ? L("Global", "Мир") : L("Local (top 10)", "Топ-10")}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
            {shown.map((r, i) => {
              const tt = titleFor(r.total);
              return (
                <li key={r.user_id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${i < 3 ? "bg-gradient-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{r.display_name ?? L("Athlete", "Атлет")}</span>
                      <span className={`mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${tt.className}`}>
                        {titleName(tt, lang)}
                      </span>
                    </span>
                  </div>
                  <span className="shrink-0 font-bold text-accent">{fmtNum(r.total)} Calists</span>
                </li>
              );
            })}
            {shown.length === 0 && (
              <li className="p-6 text-center text-sm text-muted-foreground">{L("No data yet — be the first!", "Пока пусто — стань первым!")}</li>
            )}
          </ul>
          <div className="mt-4 text-center">
            <Link to="/app" className="text-sm font-semibold text-accent hover:underline">
              {L("Train now →", "Тренироваться →")}
            </Link>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
