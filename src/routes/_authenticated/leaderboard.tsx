import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trophy, Coins, Medal } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { titleFor, titleName } from "@/lib/titles";

export const Route = createFileRoute("/_authenticated/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — Elite Calisthenics" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LeaderboardPage,
});

type Row = {
  user_id: string;
  display_name: string | null;
  calists_balance: number;
  plan: string;
};

function LeaderboardPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [rows, setRows] = useState<Row[]>([]);
  const [me, setMe] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      setMe(u.user?.id ?? null);
      const { data } = await supabase
        .from("profiles")
        .select("user_id,display_name,calists_balance,plan")
        .order("calists_balance", { ascending: false })
        .limit(100);
      setRows((data ?? []) as Row[]);
      setLoading(false);
    })();
  }, []);

  const myRank = me ? rows.findIndex((r) => r.user_id === me) + 1 : 0;
  const top = rows.slice(0, 3);
  const rest = rows.slice(3);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Season ranking", "Рейтинг сезона")}
        title={L("Leaderboard", "Лидерборд")}
        subtitle={L(
          "The season ranking is based on Calists earned in completed workouts.",
          "Рейтинг сезона основан на Calists, заработанных в завершённых тренировках.",
        )}
      />
      <section className="pb-24">
        <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
          {me && myRank > 0 && (
            <div className="rounded-2xl border border-accent/40 bg-accent/5 p-4 text-center">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                {L("Your rank", "Твоё место")}
              </p>
              <p className="mt-1 text-3xl font-bold text-accent">#{myRank}</p>
            </div>
          )}

          {top.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {top.map((r, i) => (
                <div
                  key={r.user_id}
                  className={`rounded-2xl border p-4 text-center ${
                    i === 0
                      ? "border-accent bg-card shadow-[var(--shadow-glow-primary)]"
                      : "border-border bg-card"
                  } ${r.user_id === me ? "ring-2 ring-primary" : ""}`}
                >
                  <Medal
                    className={`mx-auto h-7 w-7 ${
                      i === 0 ? "text-accent" : i === 1 ? "text-foreground/70" : "text-amber-700"
                    }`}
                  />
                  <p className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">
                    #{i + 1}
                  </p>
                  <p className="mt-1 truncate text-sm font-bold">
                    {r.display_name ?? L("Athlete", "Атлет")}
                  </p>
                  <p className="mt-1">
                    <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${titleFor(r.calists_balance).className}`}>
                      {titleName(titleFor(r.calists_balance), lang)}
                    </span>
                  </p>
                  <p className="mt-1 flex items-center justify-center gap-1 text-base font-bold text-accent">
                    <Coins className="h-3.5 w-3.5" />
                    {r.calists_balance}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-background/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">{L("Athlete", "Атлет")}</th>
                  <th className="px-4 py-3 text-left">{L("Title", "Титул")}</th>
                  <th className="px-4 py-3 text-left">{L("Plan", "Тариф")}</th>
                  <th className="px-4 py-3 text-right">Calists</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      {L("Loading…", "Загрузка…")}
                    </td>
                  </tr>
                )}
                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      {L("No athletes yet — be the first.", "Атлетов пока нет — стань первым.")}
                    </td>
                  </tr>
                )}
                {rest.map((r, i) => (
                  <tr
                    key={r.user_id}
                    className={`border-b border-border last:border-0 ${
                      r.user_id === me ? "bg-accent/10" : ""
                    }`}
                  >
                    <td className="px-4 py-3 font-bold text-muted-foreground">{i + 4}</td>
                    <td className="px-4 py-3 font-medium">
                      {r.display_name ?? L("Athlete", "Атлет")}
                      {r.user_id === me && (
                        <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-accent">
                          {L("you", "ты")}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${titleFor(r.calists_balance).className}`}>
                        {titleName(titleFor(r.calists_balance), lang)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        {r.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 font-bold text-accent">
                        <Coins className="h-3 w-3" />
                        {r.calists_balance}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <Trophy className="h-3 w-3" />
            {L("Top 100 by total Calists.", "Топ-100 по общему балансу Calists.")}
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}
