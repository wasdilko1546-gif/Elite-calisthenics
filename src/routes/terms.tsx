import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Calisthenics Pro" },
      { name: "description", content: "Terms of using the Calisthenics Pro training platform." },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  return (
    <SiteLayout>
      <PageHeader eyebrow={L("Legal", "Юридическое")} title={L("Terms of Service", "Условия использования")} />
      <article className="mx-auto max-w-3xl space-y-4 px-4 pb-24 text-sm leading-relaxed text-muted-foreground sm:px-6 lg:px-8">
        <p>{L(
          "By creating an account you agree to use Calisthenics Pro for personal training purposes. You are responsible for keeping your login credentials secure.",
          "Создавая аккаунт, вы соглашаетесь использовать Calisthenics Pro для личных тренировок. Вы несёте ответственность за безопасность своих учётных данных."
        )}</p>
        <h2 className="pt-4 text-base font-bold text-foreground">{L("Health disclaimer", "Отказ от ответственности")}</h2>
        <p>{L(
          "Calisthenics training involves physical risk. Calisthenics Pro provides programming and educational content but is not a substitute for professional medical advice. Consult a qualified professional before starting any new training program. You assume all risk of injury.",
          "Калистеника связана с физическим риском. Calisthenics Pro предоставляет программы и образовательный контент, но не заменяет консультацию врача. Перед началом любой новой программы проконсультируйтесь с врачом. Все риски травм вы принимаете на себя."
        )}</p>
        <h2 className="pt-4 text-base font-bold text-foreground">{L("Subscriptions", "Подписки")}</h2>
        <p>{L(
          "Pro and Elite plans can be cancelled at any time from your profile. Calists earned in-app are non-refundable and have no cash value.",
          "Тарифы Pro и Elite можно отменить в любой момент из профиля. Заработанные Calists не возвращаются деньгами и не имеют денежной стоимости."
        )}</p>
      </article>
    </SiteLayout>
  );
}
