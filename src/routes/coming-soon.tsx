import { createFileRoute, Link } from "@tanstack/react-router";
import { Construction } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";

export const Route = createFileRoute("/coming-soon")({
  head: () => ({
    meta: [
      { title: "Coming soon — Calisthenics Pro" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ComingSoonPage,
});

function ComingSoonPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  return (
    <SiteLayout>
      <section className="flex min-h-[70vh] items-center px-4 pt-32">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[var(--gradient-primary)] text-primary-foreground">
            <Construction className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight">
            {L("Coming soon", "Скоро будет")}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {L(
              "This page is on the roadmap. We're shipping it in the next update.",
              "Эта страница в плане. Выйдет в следующем обновлении.",
            )}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background hover:bg-accent"
          >
            {L("Back to home", "На главную")}
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}
