import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Apple, Lock, Flame, Beef, Wheat, Droplet } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/menu")({
  head: () => ({
    meta: [
      { title: "Nutrition — Calisthenics Pro" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [plan, setPlan] = useState("starter");
  const [weight, setWeight] = useState(75);

  useEffect(() => {
    supabase.rpc("current_effective_plan" as any).then(({ data }) =>
      setPlan((data as unknown as string) ?? "starter"),
    );
  }, []);

  const isElite = plan === "elite";
  const kcal = Math.round(weight * 33);
  const protein = Math.round(weight * 1.8);
  const fat = Math.round(weight * 1.0);
  const carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);

  const day = [
    {
      meal: L("Breakfast", "Завтрак"),
      items: [
        L("Oats 80g + milk + banana + peanut butter", "Овсянка 80г + молоко + банан + арахисовая паста"),
        L("3 eggs (omelette with spinach)", "3 яйца (омлет со шпинатом)"),
      ],
    },
    {
      meal: L("Lunch", "Обед"),
      items: [
        L("Chicken breast 200g + rice 100g (dry) + salad + olive oil", "Куриная грудка 200г + рис 100г (сухого) + салат + оливковое масло"),
      ],
    },
    {
      meal: L("Pre-workout", "Перед тренировкой"),
      items: [L("Coffee + apple + 20g whey", "Кофе + яблоко + 20г протеина")],
    },
    {
      meal: L("Post-workout", "После тренировки"),
      items: [L("30g whey + 50g oats or dates", "30г протеина + 50г овсянки или финики")],
    },
    {
      meal: L("Dinner", "Ужин"),
      items: [
        L("Salmon or beef 200g + potatoes 250g + vegetables", "Лосось или говядина 200г + картофель 250г + овощи"),
        L("Kefir 300ml before bed", "Кефир 300мл на ночь"),
      ],
    },
  ];

  const rules = [
    L("Eat protein at every meal — 1.6–2 g/kg per day.", "Белок в каждый приём — 1.6–2 г/кг в день."),
    L("Drink water: 30–35 ml per kg of bodyweight.", "Пей воду: 30–35 мл на кг веса."),
    L("Carbs around workouts, fats away from them.", "Углеводы около тренировки, жиры — вне неё."),
    L("80% whole foods, 20% flexibility.", "80% цельные продукты, 20% гибкости."),
  ];

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Elite feature", "Elite-функция")}
        title={L("Nutrition & menu", "Питание и меню")}
        subtitle={L("Personalized macros and a daily plan built for calisthenics.", "Персональные макросы и дневное меню под калистенику.")}
      />
      <div className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8">
        {!isElite ? (
          <div className="rounded-3xl border border-accent/40 bg-card p-10 text-center">
            <Lock className="mx-auto h-8 w-8 text-accent" />
            <h2 className="mt-3 text-xl font-bold">{L("Nutrition is an Elite feature", "Питание доступно в Elite")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {L("Upgrade to Elite to unlock the full nutrition plan and 1-on-1 coach.", "Оформи Elite чтобы открыть полный план питания и личного тренера.")}
            </p>
            <Link to="/app" className="mt-6 inline-flex rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-bold text-primary-foreground">
              {L("Go to plan", "Перейти к тарифам")}
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold">{L("Your macros", "Твои макросы")}</h2>
                  <p className="text-xs text-muted-foreground">{L("Adjust bodyweight to recalculate.", "Измени вес для пересчёта.")}</p>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <label className="text-muted-foreground">{L("Weight", "Вес")}</label>
                  <input type="number" min={40} max={150} value={weight}
                    onChange={(e) => setWeight(parseInt(e.target.value) || 70)}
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
              <h2 className="flex items-center gap-2 text-lg font-bold"><Apple className="h-5 w-5 text-accent" /> {L("Sample day", "Пример дня")}</h2>
              <div className="mt-4 space-y-3">
                {day.map((m) => (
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
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
