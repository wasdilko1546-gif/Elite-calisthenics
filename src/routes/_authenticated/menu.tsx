import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Apple, Flame, Beef, Wheat, Droplet, Lock } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/menu")({
  head: () => ({
    meta: [
      { title: "Nutrition — Elite Calisthenics" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MenuPage,
});

type PlanTier = "starter" | "pro" | "elite";

function MenuPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [plan, setPlan] = useState<PlanTier>("starter");
  const [weightInput, setWeightInput] = useState("75");
  const weight = Math.min(300, Math.max(0, parseInt(weightInput, 10) || 0));

  const [view, setView] = useState<PlanTier>("starter");
  const [training, setTraining] = useState<"strength" | "hypertrophy" | "skill">("strength");

  useEffect(() => {
    supabase.rpc("current_effective_plan" as any).then(({ data }) => {
      const p = ((data as unknown as string) ?? "starter") as PlanTier;
      setPlan(p);
      setView(p);
    });
  }, []);

  // Training-modulated macros
  const factor = training === "hypertrophy" ? 36 : training === "skill" ? 30 : 33;
  const proteinPerKg = training === "hypertrophy" ? 2.0 : training === "skill" ? 1.6 : 1.8;
  const kcal = Math.round(weight * factor);
  const protein = Math.round(weight * proteinPerKg);
  const fat = Math.round(weight * (training === "skill" ? 1.1 : 1.0));
  const carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);

  const starterDay = [
    { meal: L("Breakfast", "Завтрак"), items: [L("Oats 60g + milk + banana", "Овсянка 60г + молоко + банан"), L("2 eggs", "2 яйца")] },
    { meal: L("Lunch", "Обед"), items: [L("Chicken 150g + rice 100g + salad", "Курица 150г + рис 100г + салат")] },
    { meal: L("Dinner", "Ужин"), items: [L("Fish 150g + potatoes + vegetables", "Рыба 150г + картофель + овощи")] },
  ];

  const proDay = [
    { meal: L("Breakfast", "Завтрак"), items: [L("Oats 80g + milk + banana + peanut butter", "Овсянка 80г + молоко + банан + арахисовая паста"), L("3 eggs (omelette with spinach)", "3 яйца (омлет со шпинатом)")] },
    { meal: L("Lunch", "Обед"), items: [L("Chicken breast 200g + rice 120g + salad + olive oil", "Куриная грудка 200г + рис 120г + салат + оливковое масло")] },
    { meal: L("Pre-workout", "Перед тренировкой"), items: [L("Coffee + apple + 20g whey", "Кофе + яблоко + 20г протеина")] },
    { meal: L("Post-workout", "После тренировки"), items: [L("30g whey + 50g oats or dates", "30г протеина + 50г овсянки или финики")] },
    { meal: L("Dinner", "Ужин"), items: [L("Salmon or beef 200g + potatoes 250g + vegetables", "Лосось или говядина 200г + картофель 250г + овощи")] },
  ];

  const eliteDay = [
    { meal: L("Breakfast (7:00)", "Завтрак (7:00)"), items: [
      L("Oats 90g + milk 300ml + banana + walnuts 15g + honey", "Овсянка 90г + молоко 300мл + банан + грецкий орех 15г + мёд"),
      L("3-egg omelette + 100g cottage cheese + berries", "Омлет 3 яйца + творог 100г + ягоды"),
      L("Green tea + creatine 5g", "Зелёный чай + креатин 5г"),
    ]},
    { meal: L("Snack (10:30)", "Перекус (10:30)"), items: [L("Greek yogurt 200g + almonds 20g + apple", "Греческий йогурт 200г + миндаль 20г + яблоко")] },
    { meal: L("Lunch (13:00)", "Обед (13:00)"), items: [
      L("Chicken/beef/turkey 250g + jasmine rice or quinoa 150g", "Курица/говядина/индейка 250г + рис жасмин или киноа 150г"),
      L("Large salad + 15ml olive oil + avocado ½", "Большой салат + 15мл оливкового масла + авокадо ½"),
    ]},
    { meal: L("Pre-workout (16:00)", "Перед тренировкой (16:00)"), items: [
      L("Coffee + banana + 25g whey + 5g creatine", "Кофе + банан + 25г протеина + 5г креатина"),
    ]},
    { meal: L("Post-workout (18:30)", "После тренировки (18:30)"), items: [
      L("40g whey + 60g oats + honey + berries", "40г протеина + 60г овсянки + мёд + ягоды"),
    ]},
    { meal: L("Dinner (20:30)", "Ужин (20:30)"), items: [
      L("Wild salmon 250g + sweet potato 300g + broccoli", "Дикий лосось 250г + батат 300г + брокколи"),
      L("Omega-3 2g + magnesium 400mg", "Омега-3 2г + магний 400мг"),
    ]},
    { meal: L("Before bed (23:00)", "Перед сном (23:00)"), items: [
      L("Cottage cheese 200g or casein 30g + almond butter 15g", "Творог 200г или казеин 30г + миндальное масло 15г"),
      L("Chamomile tea + zinc 15mg", "Ромашковый чай + цинк 15мг"),
    ]},
  ];

  const rules = view === "elite"
    ? [
        L("Eat every 3–3.5 hours — 6 meals per day.", "Ешь каждые 3–3.5 часа — 6 приёмов пищи в день."),
        L("Protein 2 g/kg on training days, 1.6 g/kg on rest days.", "Белок 2 г/кг в дни тренировок, 1.6 г/кг в дни отдыха."),
        L("Carb-cycling: high on training days, low on rest days.", "Углеводный цикл: много в тренировочные дни, мало в дни отдыха."),
        L("Water 40 ml/kg + electrolytes around workouts.", "Вода 40 мл/кг + электролиты вокруг тренировки."),
        L("Supplements: whey, creatine, omega-3, vitamin D, magnesium.", "Добавки: протеин, креатин, омега-3, витамин D, магний."),
        L("Deload week every 6 weeks — 20% less calories.", "Разгрузочная неделя каждые 6 недель — минус 20% калорий."),
      ]
    : view === "pro"
    ? [
        L("Protein at every meal — 1.6–2 g/kg per day.", "Белок в каждый приём — 1.6–2 г/кг в день."),
        L("Carbs around workouts, fats away from them.", "Углеводы около тренировки, жиры — вне неё."),
        L("Water 30–35 ml/kg of bodyweight.", "Вода 30–35 мл/кг веса."),
        L("Supplements: whey + creatine.", "Добавки: протеин + креатин."),
      ]
    : [
        L("Eat protein at every meal — 1.6 g/kg per day.", "Белок в каждый приём — 1.6 г/кг в день."),
        L("Water 30 ml/kg per day.", "Вода 30 мл/кг в день."),
        L("Whole foods > processed foods.", "Цельные продукты лучше переработанных."),
      ];

  const currentDay = view === "elite" ? eliteDay : view === "pro" ? proDay : starterDay;

  const canView: PlanTier[] = plan === "elite" ? ["starter", "pro", "elite"] : plan === "pro" ? ["starter", "pro"] : ["starter"];

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Nutrition", "Питание")}
        title={L("Fuel your training.", "Топливо для тренировок.")}
        subtitle={L("Adjust to your body and training focus.", "Настрой под своё тело и цели.")}
      />
      <div className="mx-auto max-w-4xl space-y-6 px-4 pb-20 sm:px-6 lg:px-8">
        {/* Plan-view tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3">
          <div className="inline-flex rounded-full border border-border bg-background p-1">
            {(["starter", "pro", "elite"] as const).map((t) => {
              const locked = !canView.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => !locked && setView(t)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    view === t ? "bg-foreground text-background" : locked ? "cursor-not-allowed text-muted-foreground/60" : "text-muted-foreground"
                  }`}
                >
                  {locked && <Lock className="h-3 w-3" />}
                  {t.toUpperCase()}
                </button>
              );
            })}
          </div>
          <div className="inline-flex rounded-full border border-border bg-background p-1 text-xs">
            {(["strength", "hypertrophy", "skill"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setTraining(s)}
                className={`rounded-full px-3 py-1.5 font-semibold ${training === s ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}
              >
                {s === "strength" ? L("Strength", "Сила") : s === "hypertrophy" ? L("Mass", "Масса") : L("Skill", "Навык")}
              </button>
            ))}
          </div>
        </div>

        {!canView.includes(view) ? (
          <div className="rounded-3xl border border-accent/40 bg-card p-10 text-center">
            <Lock className="mx-auto h-8 w-8 text-accent" />
            <h2 className="mt-3 text-xl font-bold">{L(`Upgrade to ${view.toUpperCase()}`, `Открой ${view.toUpperCase()}`)}</h2>
          </div>
        ) : (
          <>
            <div className="rounded-3xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold">{L("Your macros", "Твои макросы")}</h2>
                  <p className="text-xs text-muted-foreground">{L("Adjust weight & training focus to recalculate.", "Меняй вес и цель — макросы пересчитаются.")}</p>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <label className="text-muted-foreground">{L("Weight", "Вес")}</label>
                  <input type="number" inputMode="numeric" min={0} max={300} value={weightInput}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9]/g, "").slice(0, 3);
                      if (raw === "") return setWeightInput("");
                      setWeightInput(String(Math.min(300, parseInt(raw, 10))));
                    }}
                    className="w-20 rounded-lg border border-border bg-background px-3 py-1.5 text-sm" />

                  <span className="text-muted-foreground">kg</span>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: Flame, label: L("Calories", "Калории"), v: `${kcal}`, u: "kcal" },
                  { icon: Beef, label: L("Protein", "Белки"), v: `${protein}`, u: "g" },
                  { icon: Droplet, label: L("Fat", "Жиры"), v: `${fat}`, u: "g" },
                  { icon: Wheat, label: L("Carbs", "Углеводы"), v: `${carbs}`, u: "g" },
                ].map((m) => (
                  <div key={m.label} className="rounded-2xl border border-border bg-background p-4 text-center">
                    <m.icon className="mx-auto h-4 w-4 text-accent" />
                    <div className="mt-1 text-2xl font-bold text-accent">{m.v}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.label} · {m.u}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Apple className="h-5 w-5 text-accent" /> {view === "elite" ? L("Elite meal plan", "План Elite") : view === "pro" ? L("Pro meal plan", "План Pro") : L("Starter meal plan", "Базовое меню")}
              </h2>
              <div className="mt-4 space-y-3">
                {currentDay.map((m) => (
                  <div key={m.meal} className="rounded-2xl border border-border bg-background p-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-accent">{m.meal}</div>
                    <ul className="mt-2 space-y-1 text-sm text-foreground/90">
                      {m.items.map((i) => <li key={i}>• {i}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-accent/30 bg-card p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-accent">{L("Rules", "Правила")}</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {rules.map((r) => <li key={r}>• {r}</li>)}
              </ul>
            </div>
          </>
        )}
      </div>
    </SiteLayout>
  );
}
