import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Elite Calisthenics" },
      { name: "description", content: "How Elite Calisthenics collects, uses and protects your data." },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  return (
    <SiteLayout>
      <PageHeader eyebrow={L("Legal", "Юридическое")} title={L("Privacy Policy", "Политика конфиденциальности")} />
      <article className="prose prose-invert mx-auto max-w-3xl px-4 pb-24 text-sm leading-relaxed text-muted-foreground sm:px-6 lg:px-8">
        <p>{L(
          "We collect only the data needed to run your training account: your email, display name, workout logs, recovery entries and Calists balance. We never sell your data and never share it with third parties without your explicit consent.",
          "Мы собираем только данные, необходимые для работы тренировочного аккаунта: email, отображаемое имя, журналы тренировок, записи восстановления и баланс Calists. Мы никогда не продаём ваши данные и не передаём их третьим лицам без вашего явного согласия."
        )}</p>
        <h2 className="mt-8 text-base font-bold text-foreground">{L("What we store", "Что мы храним")}</h2>
        <p>{L(
          "Authentication data is handled by our managed auth provider. Application data (profile, workouts, achievements, seasons) is stored in our managed database protected by row-level security so only you can access your records.",
          "Авторизация обрабатывается нашим управляемым auth-провайдером. Данные приложения (профиль, тренировки, достижения, сезоны) хранятся в управляемой базе с RLS — только вы видите свои записи."
        )}</p>
        <h2 className="mt-8 text-base font-bold text-foreground">{L("Your rights", "Ваши права")}</h2>
        <p>{L(
          "You can request export or deletion of your account at any time by emailing hello@calisthenicspro.app.",
          "Вы в любой момент можете запросить экспорт или удаление аккаунта, написав на hello@calisthenicspro.app."
        )}</p>
      </article>
    </SiteLayout>
  );
}
