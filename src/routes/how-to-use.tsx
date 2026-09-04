import { createFileRoute, Link } from "@tanstack/react-router";
import {
  UserPlus,
  ClipboardList,
  Dumbbell,
  CalendarDays,
  Bot,
  Trophy,
  Coins,
  CreditCard,
  Users,
  HeartPulse,
} from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";

export const Route = createFileRoute("/how-to-use")({
  head: () => ({
    meta: [
      { title: "How to use Elite Calisthenics — step-by-step guide" },
      {
        name: "description",
        content:
          "A step-by-step guide to Elite Calisthenics: sign up, take the level test, follow a program, plan sessions in the calendar, earn Calists and upgrade your plan.",
      },
      { property: "og:title", content: "How to use Elite Calisthenics" },
      {
        property: "og:description",
        content: "Step-by-step: registration, level test, programs, training calendar, AI coach, Calists and plans.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:title", content: "How to use Elite Calisthenics" },
      { name: "twitter:description", content: "Everything you need to start training on the platform." },
    ],
  }),
  component: HowToUsePage,
});

function HowToUsePage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);

  const steps = [
    {
      icon: UserPlus,
      to: "/auth",
      title: L("1. Create an account", "1. Создай аккаунт"),
      body: L(
        "Sign up with email or Google. On the first login you fill in your age, height, weight and your max pull-ups, dips and push-ups — this is what programs and titles are based on.",
        "Зарегистрируйся через email или Google. При первом входе укажи возраст, рост, вес и максимумы подтягиваний, брусьев и отжиманий — на этих данных строятся программы и титулы.",
      ),
      link: L("Sign up", "Регистрация"),
    },
    {
      icon: ClipboardList,
      to: "/level-test",
      title: L("2. Take the level test", "2. Пройди тест уровня"),
      body: L(
        "A short test determines your level and generates a personal program that appears in the Training section.",
        "Короткий тест определяет твой уровень и генерирует персональную программу — она появится в разделе «Тренировка».",
      ),
      link: L("Open level test", "Открыть тест"),
    },
    {
      icon: Dumbbell,
      to: "/programs",
      title: L("3. Pick a program", "3. Выбери программу"),
      body: L(
        "Programs are week-by-week plans. Free ones are open to everyone; the strongest PRO and ELITE programs unlock once you buy a plan.",
        "Программы — это план по неделям. Бесплатные доступны всем, а самые сильные PRO и ELITE программы открываются после покупки тарифа.",
      ),
      link: L("Browse programs", "Смотреть программы"),
    },
    {
      icon: CalendarDays,
      to: "/calendar",
      title: L("4. Plan sessions in the calendar", "4. Планируй в календаре"),
      body: L(
        "Add sessions to the training calendar, set a time and allow notifications — on a training day your phone reminds you.",
        "Добавляй тренировки в календарь, ставь время и разреши уведомления — в день тренировки телефон напомнит.",
      ),
      link: L("Open calendar", "Открыть календарь"),
    },
    {
      icon: Dumbbell,
      to: "/app",
      title: L("5. Log your training", "5. Записывай тренировку"),
      body: L(
        "In the Training section you log sets and reps. Finishing a workout awards Calists and adds points to the current season.",
        "В разделе «Тренировка» записывай подходы и повторения. За завершённую тренировку начисляются Calists и очки текущего сезона.",
      ),
      link: L("Start training", "Начать тренировку"),
    },
    {
      icon: HeartPulse,
      to: "/recovery",
      title: L("6. Track recovery", "6. Следи за восстановлением"),
      body: L(
        "Log sleep, nutrition, wellbeing and muscle fatigue — the platform tells you when to push and when to deload.",
        "Отмечай сон, питание, самочувствие и усталость мышц — платформа подскажет, когда давить, а когда разгрузиться.",
      ),
      link: L("Recovery guide", "Гид восстановления"),
    },
    {
      icon: Bot,
      to: "/coach",
      title: L("7. Ask the AI coach", "7. Спроси ИИ-тренера"),
      body: L(
        "The AI coach answers questions about technique, programming and nutrition, and can turn advice into your own program.",
        "ИИ-тренер отвечает по технике, построению программ и питанию, а совет может превратить в твою программу.",
      ),
      link: L("Open AI coach", "Открыть ИИ-тренера"),
    },
    {
      icon: Trophy,
      to: "/challenges",
      title: L("8. Seasons, challenges, titles", "8. Сезоны, вызовы, титулы"),
      body: L(
        "Complete seasons and challenges, unlock achievements, climb the leaderboard and earn strength titles like Bar Master.",
        "Проходи сезоны и вызовы, открывай достижения, поднимайся в рейтинге и получай силовые титулы вроде «Мастер турника».",
      ),
      link: L("See challenges", "Смотреть вызовы"),
    },
    {
      icon: Users,
      to: "/athletes",
      title: L("9. Friends and duels", "9. Друзья и дуэли"),
      body: L(
        "Find athletes, send friend requests, view their profiles and titles, and challenge them to a real duel with a Calists stake.",
        "Находи атлетов, подавай заявки в друзья, смотри их профили и титулы и вызывай на настоящую дуэль со ставкой в Calists.",
      ),
      link: L("Find athletes", "Найти атлетов"),
    },
    {
      icon: Coins,
      to: "/app",
      title: L("10. Calists", "10. Calists"),
      body: L(
        "Calists are in-app points for training, sharing the site and achievements. You can spend them on PRO/ELITE access.",
        "Calists — внутренние баллы за тренировки, репосты сайта и достижения. Их можно потратить на доступ PRO/ELITE.",
      ),
      link: L("View balance", "Посмотреть баланс"),
    },
    {
      icon: CreditCard,
      to: "/#pricing",
      title: L("11. Buy a plan", "11. Купи тариф"),
      body: L(
        "PRO and ELITE can be paid with Click by QR code — right on the Pricing block or in the Training → Plan tab. Access opens immediately after confirmation. Payments are non-refundable.",
        "PRO и ELITE оплачиваются через Click по QR-коду — прямо в блоке «Тарифы» или во вкладке «Тренировка → Тариф». Доступ открывается сразу после подтверждения. Возврата денег нет.",
      ),
      link: L("See pricing", "Смотреть тарифы"),
    },
  ];

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Help", "Помощь")}
        title={L("How to use the site", "Как пользоваться сайтом")}
        subtitle={L(
          "Eleven steps from registration to your first elite skill.",
          "Одиннадцать шагов от регистрации до первого элитного элемента.",
        )}
      />
      <div className="mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
        <ol className="grid gap-4 sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.title} className="rounded-3xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-accent/15 text-accent">
                  <s.icon className="h-5 w-5" />
                </span>
                <h2 className="text-sm font-bold">{s.title}</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              <a
                href={s.to}
                className="mt-4 inline-flex rounded-full border border-border-strong px-4 py-2 text-xs font-semibold hover:bg-secondary"
              >
                {s.link}
              </a>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-3xl border border-destructive/40 bg-destructive/5 p-5 text-sm">
          <p className="font-bold text-destructive">{L("Important about payments", "Важно об оплате")}</p>
          <p className="mt-2 text-muted-foreground">
            {L(
              "All subscription payments are final — there are no refunds. Read the full conditions in the Terms of Service.",
              "Все платежи за подписку окончательные — возврата денег нет. Полные условия — в «Условиях использования».",
            )}
          </p>
          <Link to="/terms" className="mt-3 inline-flex text-xs font-semibold text-accent underline">
            {L("Terms of Service", "Условия использования")}
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
