import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { BrainCircuit, Check, Clock3, Sparkles, Trophy, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { startCaliQuiz, submitCaliQuizAnswer } from "@/lib/cali-quiz.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/cali-quiz/")({
  head: () => ({
    meta: [
      { title: "Cali Quiz — спортивная викторина Elite Calisthenics" },
      { name: "description", content: "Ответьте на 10 спортивных вопросов за 20 секунд каждый и заработайте XP." },
      { property: "og:title", content: "Cali Quiz — Elite Calisthenics" },
      { property: "og:description", content: "10 спортивных вопросов, таймер и XP за точные быстрые ответы." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://elite-calisthenics.lovable.app/cali-quiz" }],
  }),
  component: CaliQuizPage,
});

type Question = { id: string; question: string; optionA: string; optionB: string; optionC: string; optionD: string; category: string; difficulty: string };
type Round = { sessionId: string; number: number; total: number; question: Question };
type Result = { sessionXp: number; sessionCorrect: number; totalXp: number; quizCompleted: number };

const optionKeys = ["A", "B", "C", "D"] as const;
const optionField = { A: "optionA", B: "optionB", C: "optionC", D: "optionD" } as const;

function CaliQuizPage() {
  const navigate = useNavigate();
  const startQuiz = useServerFn(startCaliQuiz);
  const submitAnswer = useServerFn(submitCaliQuizAnswer);
  const [round, setRound] = useState<Round | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [timeLeft, setTimeLeft] = useState(20);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; xp: number; answer: string | null } | null>(null);
  const sentRef = useRef(false);

  const begin = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      navigate({ to: "/auth" });
      return;
    }
    setBusy(true);
    try {
      const next = await startQuiz();
      setRound(next as Round);
      setResult(null);
      setFeedback(null);
      setTimeLeft(20);
      sentRef.current = false;
    } catch {
      toast.error("Не удалось запустить Cali Quiz. Попробуй ещё раз.");
    } finally {
      setBusy(false);
    }
  };

  const answer = useCallback(async (selected: (typeof optionKeys)[number] | null) => {
    if (!round || sentRef.current) return;
    sentRef.current = true;
    setBusy(true);
    try {
      const response = await submitAnswer({ data: { sessionId: round.sessionId, questionId: round.question.id, answer: selected } });
      const info = response as Record<string, unknown>;
      setFeedback({ correct: Boolean(info.correct), xp: Number(info.xp ?? 0), answer: selected });
      await new Promise((resolve) => setTimeout(resolve, 650));
      if (info.completed) {
        setResult({ sessionXp: Number(info.sessionXp), sessionCorrect: Number(info.sessionCorrect), totalXp: Number(info.totalXp), quizCompleted: Number(info.quizCompleted) });
        setRound(null);
      } else {
        setRound((current) => current ? { ...current, number: Number(info.number), question: info.question as Question } : current);
        setTimeLeft(20);
        setFeedback(null);
        sentRef.current = false;
      }
    } catch {
      sentRef.current = false;
      toast.error("Ответ не принят. Попробуй ещё раз.");
    } finally {
      setBusy(false);
    }
  }, [round, submitAnswer]);

  useEffect(() => {
    if (!round || feedback) return;
    const timer = window.setInterval(() => setTimeLeft((time) => {
      if (time <= 1) {
        window.clearInterval(timer);
        void answer(null);
        return 0;
      }
      return time - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [round?.question.id, feedback, answer]);

  return (
    <SiteLayout>
      <PageHeader eyebrow="Спортивная викторина" title="Cali Quiz" subtitle="10 вопросов. На каждый ответ — 20 секунд. Чем быстрее точный ответ, тем больше XP." />
      <main className="mx-auto max-w-3xl px-4 pb-24 sm:px-6 lg:px-8">
        {!round && !result && (
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <BrainCircuit className="h-10 w-10 text-accent" />
            <h2 className="mt-5 text-2xl font-bold">Проверь спортивные знания</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Вопросы по калистенике, технике, анатомии, истории спорта и правилам соревнований выбираются случайно из большого банка.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {["10 уникальных вопросов", "20 секунд на ответ", "До 100 XP за ответ"].map((label) => <div key={label} className="rounded-lg border border-border bg-background p-3 text-center text-sm font-semibold">{label}</div>)}
            </div>
            <Button size="lg" className="mt-7 w-full rounded-full" onClick={begin} disabled={busy}><Sparkles />{busy ? "ЗАПУСКАЕМ…" : "НАЧАТЬ CALI QUIZ"}</Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">Для безопасного сохранения XP требуется вход в аккаунт.</p>
          </section>
        )}

        <AnimatePresence mode="wait">
          {round && (
            <motion.section key={round.question.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }} className="rounded-2xl border border-border bg-card p-5 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-bold uppercase text-accent">Вопрос {round.number}/10</span>
                <span className={`inline-flex items-center gap-2 font-mono text-lg font-bold ${timeLeft <= 5 ? "text-destructive" : "text-foreground"}`}><Clock3 className="h-5 w-5" />00:{String(timeLeft).padStart(2, "0")}</span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary"><motion.div className={`h-full ${timeLeft <= 5 ? "bg-destructive" : "bg-primary"}`} animate={{ width: `${(timeLeft / 20) * 100}%` }} transition={{ duration: 0.25 }} /></div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-accent transition-[width]" style={{ width: `${round.number * 10}%` }} /></div>
              <p className="mt-7 text-xs uppercase text-muted-foreground">{round.question.category}</p>
              <h2 className="mt-2 text-xl font-bold leading-snug sm:text-2xl">{round.question.question}</h2>
              <div className="mt-6 grid gap-3">
                {optionKeys.map((key) => {
                  const chosen = feedback?.answer === key;
                  return <Button key={key} variant="outline" disabled={busy || Boolean(feedback)} onClick={() => void answer(key)} className={`h-auto min-h-14 justify-start whitespace-normal rounded-lg px-4 py-3 text-left ${chosen ? feedback?.correct ? "border-accent bg-accent/10" : "border-destructive bg-destructive/10" : ""}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-secondary font-bold">{key}</span><span>{round.question[optionField[key]]}</span></Button>;
                })}
              </div>
              {feedback && <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className={`mt-5 flex items-center justify-between rounded-lg border p-3 ${feedback.correct ? "border-accent/50 bg-accent/10 text-accent" : "border-destructive/50 bg-destructive/10 text-destructive"}`}><span className="inline-flex items-center gap-2 font-bold">{feedback.correct ? <Check /> : <X />}{feedback.correct ? "Верно" : feedback.answer ? "Неверно" : "Время вышло"}</span><span className="font-mono font-bold">+{feedback.xp} XP</span></motion.div>}
            </motion.section>
          )}
        </AnimatePresence>

        {result && (
          <motion.section initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="rounded-2xl border border-accent/40 bg-card p-6 text-center sm:p-8">
            <Trophy className="mx-auto h-12 w-12 text-accent" />
            <h2 className="mt-5 text-3xl font-bold">CALI QUIZ ЗАВЕРШЁН</h2>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[['Правильные ответы', `${result.sessionCorrect}/10`], ['Получено XP', result.sessionXp], ['Общий XP', result.totalXp], ['Точность', `${result.sessionCorrect * 10}%`]].map(([label, value]) => <div key={String(label)} className="rounded-lg border border-border bg-background p-4"><div className="text-2xl font-bold text-accent">{value}</div><div className="mt-1 text-xs text-muted-foreground">{label}</div></div>)}
            </div>
            <p className="mt-5 text-sm text-muted-foreground">Пройдено Quiz: {result.quizCompleted}</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><Button className="rounded-full" onClick={begin}>ИГРАТЬ ЕЩЁ</Button><Button asChild variant="outline" className="rounded-full"><Link to="/cali-quiz/leaderboard">ПОСМОТРЕТЬ ЛИДЕРБОРД</Link></Button></div>
          </motion.section>
        )}
      </main>
    </SiteLayout>
  );
}