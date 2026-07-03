import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Zap, Users, Target } from "lucide-react";

export const Route = createFileRoute("/challenges")({
  head: () => ({
    meta: [
      { title: "Challenges & Leaderboards — Calisthenics Pro" },
      { name: "description", content: "Join community challenges and climb the global calisthenics leaderboard." },
      { property: "og:title", content: "Challenges & Leaderboards — Calisthenics Pro" },
      { property: "og:description", content: "Weekly calisthenics challenges + global ranking." },
    ],
    links: [{ rel: "canonical", href: "/challenges" }],
  }),
  component: ChallengesPage,
});

const CHALLENGES = [
  { slug: "100-pulls-week", en: "100 pull-ups in a week", ru: "100 подтягиваний за неделю", reward: 200, icon: Trophy },
  { slug: "1000-pushups-month", en: "1000 push-ups in a month", ru: "1000 отжиманий за месяц", reward: 400, icon: Zap },
  { slug: "60s-dead-hang", en: "60-second dead hang", ru: "Вис 60 секунд", reward: 150, icon: Target },
  { slug: "muscle-up-2026", en: "Land your first muscle-up (2026)", ru: "Первый выход силой (2026)", reward: 500, icon: Trophy },
];

type Row = { user_id: string; total: number; display_name: string | null };

function ChallengesPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [board, setBoard] = useState<Row[]>([]);
  const [scope, setScope] = useState<"global" | "local">("global");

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
    })();
  }, []);

  const shown = scope === "global" ? board : board.slice(0, 10);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Community", "Сообщество")}
        title={L("Challenges & Leaderboard", "Вызовы и рейтинг")}
        subtitle={L("Join a challenge, climb the ranks, earn Calists.", "Прими вызов, поднимайся в рейтинге, зарабатывай Calists.")}
      />
      <div className="mx-auto max-w-5xl space-y-8 px-4 pb-20 sm:px-6 lg:px-8">
        <section>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Trophy className="h-5 w-5 text-accent" /> {L("Active challenges", "Активные вызовы")}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CHALLENGES.map((c) => (
              <div key={c.slug} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--gradient-primary)] text-primary-foreground">
                  <c.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold">{lang === "ru" ? c.ru : c.en}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {L("Reward:", "Награда:")} <span className="font-bold text-accent">+{c.reward} Calists</span>
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {L("Track progress in the training tab — reps count automatically.", "Прогресс считается на вкладке тренировки — повторения учитываются автоматически.")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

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
            {shown.map((r, i) => (
              <li key={r.user_id} className="flex items-center justify-between px-5 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${i < 3 ? "bg-[var(--gradient-primary)] text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{i + 1}</span>
                  <span className="font-medium">{r.display_name ?? L("Athlete", "Атлет")}</span>
                </div>
                <span className="font-bold text-accent">{r.total.toLocaleString()} Calists</span>
              </li>
            ))}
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
