import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Dumbbell, Target, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/level-test")({
  head: () => ({ meta: [
    { title: "Тест уровня калистеники — Elite Calisthenics" },
    { name: "description", content: "Пять вопросов о подтягиваниях, брусьях и навыках помогут определить примерный уровень и следующую цель." },
    { property: "og:title", content: "Какой у тебя уровень в калистенике? — Elite Calisthenics" },
    { property: "og:description", content: "Пройди тест из пяти вопросов и узнай свой примерный уровень в калистенике." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "https://elite-calisthenics.lovable.app/level-test" }] }),
  component: LevelTest,
});

const questions = [
  { title: "Сколько чистых подтягиваний ты можешь выполнить?", choices: ["0", "1–5", "6–10", "11–20", "21+"] },
  { title: "Сколько чистых отжиманий на брусьях ты можешь выполнить?", choices: ["0", "1–5", "6–10", "11–20", "21+", "Не могу выполнять"] },
  { title: "Можешь ли ты выполнить выход силой?", choices: ["Нет", "Почти", "Да"] },
  { title: "Сколько ты можешь удерживать стойку на руках?", choices: ["Нет", "До 10 секунд", "10–30 секунд", "Более 30 секунд"] },
  { title: "Какая твоя главная цель?", choices: ["Больше подтягиваний", "Выход силой", "Передний вис", "Стойка на руках", "Общая сила"] },
] as const;

function assess(answers: string[]) {
  const strengthScore = ["0", "1–5", "6–10", "11–20", "21+"].indexOf(answers[0]);
  const dipScore = Math.max(0, ["0", "1–5", "6–10", "11–20", "21+"].indexOf(answers[1]));
  const skillScore = answers[2] === "Да" ? 3 : answers[2] === "Почти" ? 1 : 0;
  const handstandScore = Math.max(0, ["Нет", "До 10 секунд", "10–30 секунд", "Более 30 секунд"].indexOf(answers[3]));
  const score = strengthScore * 2 + dipScore * 2 + skillScore + handstandScore;
  const level = score >= 15 ? "ПРОДВИНУТЫЙ" : score >= 7 ? "СРЕДНИЙ" : "НАЧИНАЮЩИЙ";
  const levelKey = level === "ПРОДВИНУТЫЙ" ? "advanced" : level === "СРЕДНИЙ" ? "intermediate" : "beginner";
  const strengths = [
    strengthScore >= 2 ? "Хорошая база в подтягиваниях" : null,
    dipScore >= 2 ? "Уверенная работа на брусьях" : null,
    skillScore >= 3 ? "Освоен выход силой" : null,
    handstandScore >= 2 ? "Контроль стойки на руках" : null,
  ].filter(Boolean);
  const improvements = [
    strengthScore < 2 ? "Тяговая сила и чистые подтягивания" : null,
    dipScore < 2 ? "Жимовая сила на брусьях" : null,
    skillScore < 3 ? "Техника выхода силой" : null,
    handstandScore < 2 ? "Баланс в стойке на руках" : null,
  ].filter(Boolean);
  const goal = answers[4];
  const focus: Record<string, string> = {
    "Больше подтягиваний": "Постепенно наращивай объём строгих подтягиваний и работай над контролем лопаток.",
    "Выход силой": "Развивай высокую тягу, переход над перекладиной и стабильный жим в упоре.",
    "Передний вис": "Укрепляй корпус и плечевой пояс, переходя от группировки к более длинным удержаниям.",
    "Стойка на руках": "Работай над устойчивостью плеч, положением корпуса и балансом у стены.",
    "Общая сила": "Сочетай тягу, жим, упражнения для ног и корпуса с постепенной нагрузкой.",
  };
  return { level, levelKey, strengths: strengths.length ? strengths : ["Ты определил отправную точку"], improvements: improvements.length ? improvements : ["Поддержание техники и контроль нагрузки"], focus: focus[goal] ?? "Развивай силу постепенно.", goal };
}

function LevelTest() {
  const navigate = useNavigate();
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const finished = step === questions.length;
  const result = finished ? assess(answers) : null;

  const savePlan = async () => {
    if (!result) return;
    setSaving(true);
    const { data } = await supabase.auth.getUser();
    if (!data.user) { setSaving(false); navigate({ to: "/auth" }); return; }
    const planText = `Уровень: ${result.level}\nЦель: ${result.goal}\nТренировочный фокус: ${result.focus}\nОбласти для улучшения: ${result.improvements.join(", ")}.`;
    const { error } = await supabase.from("profiles").update({ active_program_text: planText, active_program_name: `План · ${result.goal}`, user_goal: result.goal, user_level: result.levelKey, goal_progress: 0 }).eq("user_id", data.user.id);
    setSaving(false);
    if (error) { toast.error("Не удалось сохранить план"); return; }
    toast.success("План сохранён");
    navigate({ to: "/app" });
  };

  return <SiteLayout>
    <PageHeader eyebrow="Тест уровня" title="КАКОЙ У ТЕБЯ УРОВЕНЬ В КАЛИСТЕНИКЕ?" subtitle="Пять вопросов помогут оценить отправную точку и выбрать тренировочный фокус." />
    <main className="mx-auto max-w-2xl px-4 pb-24 sm:px-6 lg:px-8">
      {step === -1 && <section className="rounded-2xl border border-border bg-card p-6 sm:p-8"><Dumbbell className="h-10 w-10 text-accent" /><h2 className="mt-5 text-2xl font-bold">Начнём с твоей базы</h2><p className="mt-3 text-muted-foreground">Отвечай исходя из чистой техники. Результат приблизительный и не является медицинской рекомендацией.</p><Button size="lg" className="mt-7 w-full rounded-full" onClick={() => setStep(0)}>НАЧАТЬ ТЕСТ <ArrowRight /></Button></section>}
      {step >= 0 && step < questions.length && <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="text-xs font-bold uppercase text-accent">Вопрос {step + 1} из {questions.length}</div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary transition-[width]" style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
        <h2 className="mt-7 text-xl font-bold sm:text-2xl">{questions[step].title}</h2>
        <div className="mt-6 grid gap-3">{questions[step].choices.map((choice) => <Button key={choice} variant="outline" className={`h-auto min-h-12 justify-start whitespace-normal rounded-lg px-4 py-3 text-left ${answers[step] === choice ? "border-accent bg-accent/10 text-accent" : ""}`} onClick={() => setAnswers((previous) => { const next = [...previous]; next[step] = choice; return next; })}>{choice}</Button>)}</div>
        <div className="mt-6 flex gap-3"><Button variant="outline" className="rounded-full" onClick={() => setStep((value) => value - 1)}><ArrowLeft /> Назад</Button><Button className="flex-1 rounded-full" disabled={!answers[step]} onClick={() => setStep((value) => value + 1)}>{step === 4 ? "УЗНАТЬ УРОВЕНЬ" : "ДАЛЬШЕ"}<ArrowRight /></Button></div>
      </section>}
      {result && <section className="rounded-2xl border border-accent/40 bg-card p-6 sm:p-8"><div className="flex items-center gap-2 text-accent"><CheckCircle2 className="h-5 w-5" /><span className="text-xs font-bold uppercase">ТВОЙ УРОВЕНЬ</span></div><h2 className="mt-3 text-3xl font-bold sm:text-4xl">{result.level}</h2><p className="mt-3 text-sm text-muted-foreground">Это приблизительная оценка по твоим ответам.</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2"><div><h3 className="font-bold text-accent">Сильные стороны</h3><ul className="mt-3 space-y-2 text-sm text-muted-foreground">{result.strengths.map((item) => <li key={item}>• {item}</li>)}</ul></div><div><h3 className="font-bold text-accent">Области для улучшения</h3><ul className="mt-3 space-y-2 text-sm text-muted-foreground">{result.improvements.map((item) => <li key={item}>• {item}</li>)}</ul></div></div>
        <div className="mt-7 border-t border-border pt-6"><div className="flex items-center gap-2 font-bold"><TrendingUp className="h-5 w-5 text-accent" /> Тренировочный фокус</div><p className="mt-2 text-sm text-muted-foreground">{result.focus}</p></div>
        <div className="mt-6 flex items-center gap-2 font-bold"><Target className="h-5 w-5 text-accent" /> ТВОЯ СЛЕДУЮЩАЯ ЦЕЛЬ</div><p className="mt-2 text-lg font-semibold">{result.goal}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Button className="flex-1 rounded-full" onClick={() => void savePlan()} disabled={saving}>{saving ? "СОХРАНЯЕМ…" : "ПОЛУЧИТЬ МОЙ ПЛАН"}</Button><Button variant="outline" asChild className="flex-1 rounded-full"><Link to="/app">ОТСЛЕЖИВАТЬ ПРОГРЕСС</Link></Button></div>
      </section>}
    </main>
  </SiteLayout>;
}