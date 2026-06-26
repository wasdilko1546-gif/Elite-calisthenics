import { createFileRoute } from "@tanstack/react-router";
import { Bed, Apple, Heart, Activity } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";

export const Route = createFileRoute("/recovery")({
  head: () => ({
    meta: [
      { title: "Recovery — Sleep, Nutrition & Rest | Calisthenics Pro" },
      {
        name: "description",
        content:
          "How to recover like an athlete — sleep, nutrition and muscle recovery for calisthenics.",
      },
      { property: "og:title", content: "Recovery — Calisthenics Pro" },
      {
        property: "og:description",
        content:
          "Sleep 7–9h, protein 1.6–2 g/kg, smart rest days. Your training is only as good as your recovery.",
      },
    ],
  }),
  component: RecoveryPage,
});

function RecoveryPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);

  const sections = [
    {
      icon: Bed,
      title: L("Sleep", "Сон"),
      lead: L(
        "Sleep is when you actually get stronger. Without it, the work on the bar does nothing.",
        "Сила приходит во сне. Без сна работа на турнике превращается в износ.",
      ),
      items: [
        {
          q: L("How much sleep do I need?", "Сколько спать?"),
          a: L(
            "Aim for 7–9 hours every night. Strength athletes recovering from heavy pull sessions sit closer to 8–9. Less than 6 hours measurably reduces force output, slows protein synthesis and raises injury risk.",
            "Цель — 7–9 часов каждую ночь. После тяжёлых подтягиваний нужен скорее верх диапазона (8–9). Меньше 6 часов измеримо снижает силу, тормозит синтез белка и повышает риск травм.",
          ),
        },
        {
          q: L("Why sleep matters for strength", "Почему сон важен для силы"),
          a: L(
            "Most growth hormone is released during deep sleep. Skipping it doesn't just feel bad — it cancels out the stimulus from your training. Two short nights in a row can drop a max set by a full rep.",
            "Гормон роста секретируется в основном в глубоком сне. Пропустить его — значит обнулить стимул от тренировки. Две короткие ночи подряд могут отнять у максимального подхода целое повторение.",
          ),
        },
        {
          q: L("Tips for better sleep", "Как спать лучше"),
          a: L(
            "Same wake time daily. No screens 30 min before bed. Cool, dark room (18–20°C). No caffeine after 14:00. Heavy training too close to bed (< 2h) will keep you wired.",
            "Один и тот же подъём каждый день. Без экранов 30 минут до сна. Прохладная тёмная комната (18–20°C). Без кофеина после 14:00. Тяжёлая тренировка позже чем за 2 часа до сна — гарантированная бессонница.",
          ),
        },
      ],
    },
    {
      icon: Apple,
      title: L("Nutrition", "Питание"),
      lead: L(
        "You can't out-train poor nutrition. Calisthenics demands lean mass and a strong joints — fuel both.",
        "Тренировками не перекрыть слабое питание. Калистеника требует сухой массы и крепких суставов — корми и то, и другое.",
      ),
      items: [
        {
          q: L("How much protein?", "Сколько белка?"),
          a: L(
            "1.6–2.2 g of protein per kg of bodyweight per day. Split it across 3–5 meals — your body uses ~30–40 g per sitting. Best sources: chicken, eggs, fish, dairy, legumes, tofu.",
            "1.6–2.2 г белка на кг веса в сутки. Раздели на 3–5 приёмов — за один приём усваивается ~30–40 г. Лучшие источники: курица, яйца, рыба, молочка, бобовые, тофу.",
          ),
        },
        {
          q: L("What to eat around training", "Что есть до и после тренировки"),
          a: L(
            "Pre (60–90 min before): light carbs + small protein — banana + Greek yogurt, oats + whey. Post (within 90 min): 25–40 g protein + carbs — chicken & rice, eggs & potatoes, whey & fruit.",
            "До (за 60–90 минут): лёгкие углеводы + немного белка — банан + йогурт, овсянка + протеин. После (в течение 90 минут): 25–40 г белка + углеводы — курица с рисом, яйца с картошкой, протеин с фруктом.",
          ),
        },
        {
          q: L("Bulking vs maintenance", "Набор массы vs удержание"),
          a: L(
            "For pull-ups, lighter is better — every kg moves. Hold a small surplus (+150–250 kcal) for muscle gain, or maintenance if you already look the part. Avoid aggressive cuts during strength blocks.",
            "Для подтягиваний легче — лучше: каждый килограмм нужно тянуть. На массе держи небольшой избыток (+150–250 ккал) или поддержку, если форма уже хорошая. Избегай агрессивных сушек на силовых блоках.",
          ),
        },
        {
          q: L("Hydration", "Гидратация"),
          a: L(
            "30–40 ml per kg of bodyweight daily. Add 500 ml before a session, sip 200–300 ml every 20 min on the bar in heat.",
            "30–40 мл на кг веса в сутки. +500 мл за сессию, по 200–300 мл каждые 20 минут на турнике в жару.",
          ),
        },
      ],
    },
    {
      icon: Activity,
      title: L("Muscle recovery", "Восстановление мышц"),
      lead: L(
        "Strength is built on rest days — not during the workout. Recovery isn't optional, it's part of the program.",
        "Сила строится в дни отдыха — не на самой тренировке. Восстановление не опция, а часть программы.",
      ),
      items: [
        {
          q: L("How often should I rest?", "Как часто отдыхать?"),
          a: L(
            "Beginner: 2–3 sessions/week with full rest days between. Intermediate: 3–4 sessions, never two heavy pull days back-to-back. Advanced: 4–6 with planned deloads every 4–6 weeks.",
            "Новичок: 2–3 тренировки в неделю с полным выходным между ними. Средний: 3–4, никогда два тяжёлых тяга дня подряд. Продвинутый: 4–6 + плановый дилоад каждые 4–6 недель.",
          ),
        },
        {
          q: L("Signs of overtraining", "Признаки перетренированности"),
          a: L(
            "Sleep gets worse, not better. Resting heart rate climbs. Strength drops 2 sessions in a row. Mood and motivation crash. Constant joint ache. Take 5–7 days light and the picture flips.",
            "Сон становится хуже, а не лучше. Пульс в покое растёт. Сила падает 2 сессии подряд. Настроение и мотивация на дне. Постоянная ноющая боль в суставах. Скинь нагрузку на 5–7 дней — картина перевернётся.",
          ),
        },
        {
          q: L("Active recovery", "Активное восстановление")
          ,
          a: L(
            "Walking 30–45 min, easy cycling, mobility work, light yoga. Increases blood flow to recovering tissue without adding fatigue. Beats lying flat.",
            "Ходьба 30–45 минут, лёгкий велосипед, мобилити, мягкая йога. Усиливают приток крови без добавления усталости. Лучше лежания.",
          ),
        },
        {
          q: L("Mobility for bar work", "Мобильность под турник"),
          a: L(
            "Daily 5-min routine: shoulder dislocates with band, thoracic openers, scapular hangs, wrist circles, hip flexor stretch. Saves elbows on muscle-ups and shoulders on front lever.",
            "Ежедневные 5 минут: вращения плеч с резинкой, раскрытие грудного отдела, висы со скапулярной работой, круги кистями, растяжка сгибателей бедра. Спасает локти на выходе силой и плечи на фронт-левере.",
          ),
        },
      ],
    },
    {
      icon: Heart,
      title: L("Daily wellbeing", "Самочувствие"),
      lead: L(
        "Log it every day in the app. The AI Coach uses it to decide whether tomorrow is heavy or easy.",
        "Отмечай каждый день в приложении. AI-тренер по этим данным решает, тяжёлый завтра день или лёгкий.",
      ),
      items: [
        {
          q: L("What to track", "Что отмечать"),
          a: L(
            "Sleep hours, nutrition quality, wellbeing, muscle fatigue. 30 seconds per day. The trend matters more than any single day.",
            "Часы сна, качество питания, самочувствие, усталость мышц. 30 секунд в день. Тренд важнее отдельного дня.",
          ),
        },
        {
          q: L("Red flags two days in a row", "Красные флаги 2 дня подряд"),
          a: L(
            "Fatigue ≥ 4 and wellbeing ≤ 2 two days running → swap the next planned session for mobility and a walk. Push through it and you lose a week, not a day.",
            "Усталость ≥ 4 и самочувствие ≤ 2 два дня подряд → замени следующую тренировку на мобильность и прогулку. Пойдёшь через силу — потеряешь неделю, а не день.",
          ),
        },
      ],
    },
  ];

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Recovery", "Восстановление")}
        title={L("Recover like an athlete.", "Восстанавливайся как атлет.")}
        subtitle={L(
          "Your training is only as good as your recovery. Sleep, nutrition and rest done right.",
          "Тренировка стоит ровно столько, сколько твоё восстановление. Сон, питание и отдых по делу.",
        )}
      />
      <section className="pb-24">
        <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
          {sections.map((s) => (
            <div key={s.title} className="rounded-3xl border border-border bg-card p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--gradient-primary)] text-primary-foreground">
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">{s.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.lead}</p>
                </div>
              </div>
              <Accordion type="single" collapsible className="mt-6 space-y-2">
                {s.items.map((it, i) => (
                  <AccordionItem
                    key={i}
                    value={`${s.title}-${i}`}
                    className="overflow-hidden rounded-xl border border-border bg-background/30 px-4"
                  >
                    <AccordionTrigger className="text-left text-sm font-semibold hover:no-underline">
                      {it.q}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                      {it.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
