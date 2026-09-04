import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Elite Calisthenics" },
      { name: "description", content: "Terms of using the Elite Calisthenics training platform." },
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
          "By creating an account you agree to use Elite Calisthenics for personal training purposes. You are responsible for keeping your login credentials secure.",
          "Создавая аккаунт, вы соглашаетесь использовать Elite Calisthenics для личных тренировок. Вы несёте ответственность за безопасность своих учётных данных."
        )}</p>
        <h2 className="pt-4 text-base font-bold text-foreground">{L("Health disclaimer", "Отказ от ответственности")}</h2>
        <p>{L(
          "Calisthenics training involves physical risk. Elite Calisthenics provides programming and educational content but is not a substitute for professional medical advice. Consult a qualified professional before starting any new training program. You assume all risk of injury.",
          "Калистеника связана с физическим риском. Elite Calisthenics предоставляет программы и образовательный контент, но не заменяет консультацию врача. Перед началом любой новой программы проконсультируйтесь с врачом. Все риски травм вы принимаете на себя."
        )}</p>
        <h2 className="pt-4 text-base font-bold text-foreground">{L("Subscriptions and payments", "Подписки и оплата")}</h2>
        <p>{L(
          "Pro and Elite subscriptions are digital products. Access is granted immediately after the payment is confirmed.",
          "Тарифы Pro и Elite — цифровые продукты. Доступ открывается сразу после подтверждения оплаты."
        )}</p>
        <p className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 font-semibold text-foreground">{L(
          "NO REFUNDS. All payments are final. A paid subscription cannot be refunded, cancelled retroactively, exchanged or transferred to another account — including cases of partial use or unused time. By completing the payment you confirm that you agree to this condition.",
          "ВОЗВРАТА ДЕНЕГ НЕТ. Все платежи окончательные. Оплаченная подписка не подлежит возврату, отмене с возвратом средств, обмену или переносу на другой аккаунт — в том числе при частичном или неиспользованном сроке. Совершая оплату, вы подтверждаете согласие с этим условием."
        )}</p>
        <p>{L(
          "A subscription does not renew automatically: when the paid period ends, the account returns to the free Starter plan. Calists earned in-app are virtual points — they are non-refundable and have no cash value.",
          "Подписка не продлевается автоматически: по окончании оплаченного срока аккаунт возвращается на бесплатный тариф Starter. Заработанные Calists — виртуальные баллы, они не обмениваются на деньги и не имеют денежной стоимости."
        )}</p>
      </article>
    </SiteLayout>
  );
}
