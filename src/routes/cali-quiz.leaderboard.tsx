import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Medal, Sparkles } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/cali-quiz/leaderboard")({
  head: () => ({ meta: [
    { title: "Рейтинг Cali Quiz — Elite Calisthenics" },
    { name: "description", content: "Рейтинг игроков Cali Quiz по общему XP и правильным ответам." },
    { property: "og:title", content: "Рейтинг Cali Quiz — Elite Calisthenics" },
    { property: "og:description", content: "Отдельный рейтинг игроков спортивной викторины Cali Quiz." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "https://elite-calisthenics.lovable.app/cali-quiz/leaderboard" }] }),
  component: QuizLeaderboard,
});

type Row = { place: number; user_id: string; display_name: string; total_xp: number; quiz_completed: number; correct_answers: number };

function QuizLeaderboard() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => { void (async () => { const { data, error } = await supabase.rpc("get_cali_quiz_leaderboard"); setFailed(Boolean(error)); setRows((data ?? []) as Row[]); setLoading(false); })(); }, []);
  return <SiteLayout><PageHeader eyebrow="Отдельный рейтинг" title="РЕЙТИНГ CALI QUIZ" subtitle="Сортировка по общему XP, затем по правильным ответам и времени достижения результата." />
    <main className="mx-auto max-w-3xl px-4 pb-24 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm"><thead className="border-b border-border bg-background/50 text-xs uppercase text-muted-foreground"><tr><th className="px-3 py-3 text-left">Место</th><th className="px-3 py-3 text-left">Имя</th><th className="px-3 py-3 text-right">XP</th><th className="px-3 py-3 text-right">Quiz</th></tr></thead>
          <tbody>{loading && <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">Загрузка…</td></tr>}{!loading && failed && <tr><td colSpan={4} className="p-10 text-center text-muted-foreground">Не удалось загрузить рейтинг. Обнови страницу.</td></tr>}{!loading && !failed && rows.length === 0 && <tr><td colSpan={4} className="p-10 text-center"><Medal className="mx-auto h-8 w-8 text-accent" /><p className="mt-3 font-semibold">Пока здесь никого нет. Стань первым!</p></td></tr>}{rows.map((row) => <tr key={row.user_id} className="border-b border-border last:border-0"><td className="px-3 py-4 font-bold text-accent">#{row.place}</td><td className="px-3 py-4 font-semibold">{row.display_name}</td><td className="px-3 py-4 text-right font-mono font-bold">{row.total_xp}</td><td className="px-3 py-4 text-right">{row.quiz_completed}</td></tr>)}</tbody></table>
      </div>
      <Button asChild className="mt-6 w-full rounded-full"><Link to="/cali-quiz"><Sparkles />ИГРАТЬ В CALI QUIZ</Link></Button>
    </main></SiteLayout>;
}