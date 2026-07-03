import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { GOALS } from "@/data/training";

export const Route = createFileRoute("/level-test")({
  head: () => ({
    meta: [
      { title: "Test Your Level — Calisthenics Pro" },
      { name: "description", content: "Answer 4 quick questions and get a personalized calisthenics program with your level." },
      { property: "og:title", content: "Test Your Level — Calisthenics Pro" },
      { property: "og:description", content: "A 60-second test that generates a personal calisthenics plan." },
    ],
    links: [{ rel: "canonical", href: "/level-test" }],
  }),
  component: LevelTest,
});

type Answers = { pullups: number; dips: number; hasBar: "yes" | "no"; goal: string };

function buildProgram(a: Answers, lang: "en" | "ru") {
  let level: "Beginner" | "Intermediate" | "Advanced" = "Beginner";
  if (a.pullups >= 10 && a.dips >= 15) level = "Advanced";
  else if (a.pullups >= 5) level = "Intermediate";

  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const goal = GOALS.find((g) => g.slug === a.goal) ?? GOALS[0];
  const goalName = lang === "ru" ? goal.nameRu : goal.name;

  const header = L(
    `Personal ${level} plan for goal: ${goalName}.`,
    `Персональный план (${level === "Beginner" ? "Начинающий" : level === "Intermediate" ? "Средний" : "Продвинутый"}) под цель: ${goalName}.`,
  );

  const barNote = a.hasBar === "yes"
    ? L("You have a bar — full pull work is included.", "Турник есть — полная тяговая работа включена.")
    : L("No bar — start with door/table rows and towel pulls, then find a bar ASAP.", "Без турника — начни с горизонтальных тяг (стол/дверь) с полотенцем, потом найди турник как можно скорее.");

  const week = level === "Beginner"
    ? L(
        "Mon: Scapular pulls 3×8, negatives 4×3 (5s), push-ups 3×max\nWed: Dead hang 3×30s, band pull-ups 3×5, dips (assisted) 3×5\nFri: Rows 3×8, planks 3×30s, mobility 10 min",
        "Пн: Скапулярные 3×8, негативы 4×3 (5с), отжимания 3×макс\nСр: Вис 3×30с, подтягивания с резинкой 3×5, брусья с помощью 3×5\nПт: Тяги 3×8, планка 3×30с, мобильность 10 мин",
      )
    : level === "Intermediate"
    ? L(
        "Mon: Pull-ups 5×6, dips 5×8, hollow 3×30s\nWed: Weighted pull-ups 4×5, push-ups 4×15, L-sit tuck 3×15s\nFri: Pull-ups pyramid 1-2-3-4-5-4-3-2-1, dips 4×10",
        "Пн: Подтягивания 5×6, брусья 5×8, hollow 3×30с\nСр: Подтягивания с весом 4×5, отжимания 4×15, L-sit 3×15с\nПт: Пирамида 1-2-3-4-5-4-3-2-1, брусья 4×10",
      )
    : L(
        "Mon: Weighted pull-ups 6×3, weighted dips 6×5, tuck FL 4×10s\nWed: Explosive pull-ups 5×3, muscle-up drills 5×3, planche lean 4×15s\nFri: Advanced tuck FL 4×10s, one-arm pull-up progressions, HS holds",
        "Пн: Подтягивания с весом 6×3, брусья с весом 6×5, tuck FL 4×10с\nСр: Взрывные подтягивания 5×3, отработка выхода 5×3, planche lean 4×15с\nПт: Продвинутая группировка FL 4×10с, прогрессии OAPU, стойка",
      );

  return `${header}\n\n${barNote}\n\n${L("Weekly plan:", "Недельный план:")}\n${week}\n\n${L("Sessions per week:", "Тренировок в неделю:")} 3\n${L("Progress checks every 4 weeks.", "Проверка прогресса каждые 4 недели.")}`;
}

function LevelTest() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({ pullups: 0, dips: 0, hasBar: "yes", goal: "first-pull-up" });
  const [result, setResult] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => Math.max(0, s - 1));

  const finish = () => {
    setResult(buildProgram(a, lang));
    setStep(5);
  };

  const saveAsProgram = async () => {
    if (!result) return;
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { navigate({ to: "/auth" }); return; }
    const level = a.pullups >= 10 && a.dips >= 15 ? "advanced" : a.pullups >= 5 ? "intermediate" : "beginner";
    const goal = GOALS.find((g) => g.slug === a.goal);
    const name = L(`Personal plan · ${goal?.name}`, `Персональный план · ${goal?.nameRu}`);
    const { error } = await supabase
      .from("profiles")
      .update({
        active_program_text: result,
        active_program_name: name,
        user_goal: a.goal,
        user_level: level,
        goal_progress: 0,
      } as any)
      .eq("user_id", u.user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(L("Program saved to your training tab!", "Программа сохранена во вкладке тренировки!"));
    navigate({ to: "/app" });
  };

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Level test", "Тест уровня")}
        title={L("Get your personal plan.", "Получи свой план.")}
        subtitle={L("4 questions, then a full program.", "4 вопроса — и готовая программа.")}
      />
      <div className="mx-auto max-w-2xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          {step === 0 && (
            <div>
              <h2 className="text-lg font-bold">{L("How many strict pull-ups can you do?", "Сколько строгих подтягиваний ты делаешь?")}</h2>
              <input
                type="number" min={0} max={50}
                value={a.pullups}
                onChange={(e) => setA({ ...a, pullups: Math.max(0, parseInt(e.target.value) || 0) })}
                className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-3 text-lg"
              />
              <button onClick={next} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-bold text-primary-foreground">
                {L("Next", "Дальше")} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
          {step === 1 && (
            <div>
              <h2 className="text-lg font-bold">{L("How many strict dips can you do?", "Сколько строгих брусьев ты делаешь?")}</h2>
              <input
                type="number" min={0} max={100}
                value={a.dips}
                onChange={(e) => setA({ ...a, dips: Math.max(0, parseInt(e.target.value) || 0) })}
                className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-3 text-lg"
              />
              <div className="mt-6 flex gap-2">
                <button onClick={back} className="flex-1 rounded-full border border-border-strong px-6 py-3 text-sm font-semibold">{L("Back", "Назад")}</button>
                <button onClick={next} className="flex-1 rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-bold text-primary-foreground">{L("Next", "Дальше")}</button>
              </div>
            </div>
          )}
          {step === 2 && (
            <div>
              <h2 className="text-lg font-bold">{L("Do you have access to a pull-up bar?", "Есть ли у тебя доступ к турнику?")}</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {(["yes", "no"] as const).map((v) => (
                  <button key={v} onClick={() => setA({ ...a, hasBar: v })}
                    className={`rounded-2xl border px-4 py-4 text-sm font-semibold ${a.hasBar === v ? "border-accent bg-accent/10 text-accent" : "border-border"}`}>
                    {v === "yes" ? L("Yes", "Да") : L("No", "Нет")}
                  </button>
                ))}
              </div>
              <div className="mt-6 flex gap-2">
                <button onClick={back} className="flex-1 rounded-full border border-border-strong px-6 py-3 text-sm font-semibold">{L("Back", "Назад")}</button>
                <button onClick={next} className="flex-1 rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-bold text-primary-foreground">{L("Next", "Дальше")}</button>
              </div>
            </div>
          )}
          {step === 3 && (
            <div>
              <h2 className="text-lg font-bold">{L("Pick your main goal:", "Выбери главную цель:")}</h2>
              <div className="mt-4 grid gap-2">
                {GOALS.map((g) => (
                  <button
                    key={g.slug}
                    onClick={() => setA({ ...a, goal: g.slug })}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold ${a.goal === g.slug ? "border-accent bg-accent/10 text-accent" : "border-border"}`}
                  >
                    {lang === "ru" ? g.nameRu : g.name}
                  </button>
                ))}
              </div>
              <div className="mt-6 flex gap-2">
                <button onClick={back} className="flex-1 rounded-full border border-border-strong px-6 py-3 text-sm font-semibold">{L("Back", "Назад")}</button>
                <button onClick={finish} className="flex-1 rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-bold text-primary-foreground">{L("Generate program", "Сгенерировать программу")}</button>
              </div>
            </div>
          )}
          {step === 5 && result && (
            <div>
              <div className="flex items-center gap-2 text-accent">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">{L("Your program", "Твоя программа")}</span>
              </div>
              <pre className="mt-3 whitespace-pre-wrap rounded-2xl border border-border bg-background p-4 text-sm">{result}</pre>
              <button
                onClick={saveAsProgram}
                disabled={saving}
                className="mt-5 w-full rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
              >
                {saving ? L("Saving…", "Сохраняю…") : L("Save as my active program", "Сохранить как активную программу")}
              </button>
            </div>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
