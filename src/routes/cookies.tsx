import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Cookies — Calisthenics Pro" },
      { name: "description", content: "How Calisthenics Pro uses cookies and local storage." },
    ],
  }),
  component: CookiesPage,
});

function CookiesPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  return (
    <SiteLayout>
      <PageHeader eyebrow={L("Legal", "Юридическое")} title={L("Cookie Policy", "Политика cookies")} />
      <article className="mx-auto max-w-3xl space-y-4 px-4 pb-24 text-sm leading-relaxed text-muted-foreground sm:px-6 lg:px-8">
        <p>{L(
          "Calisthenics Pro uses only essential cookies and browser local storage to keep you signed in and remember your language preference. We do not use third-party advertising or tracking cookies.",
          "Calisthenics Pro использует только необходимые cookies и localStorage браузера для авторизации и сохранения языка интерфейса. Мы не используем рекламные или трекинговые cookies третьих сторон."
        )}</p>
      </article>
    </SiteLayout>
  );
}
