import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { GUIDES } from "@/data/guides";
import { useI18n } from "@/i18n/i18n";
import { BookOpen, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/guides")({
  head: () => ({
    meta: [
      { title: "Guides — Calisthenics Pro" },
      { name: "description", content: "Practical calisthenics guides: pull-ups from zero, muscle-up, front lever, grip strength, teen training." },
      { property: "og:title", content: "Guides — Calisthenics Pro" },
      { property: "og:description", content: "Practical calisthenics guides with text, video and programs." },
    ],
    links: [{ rel: "canonical", href: "/guides" }],
  }),
  component: GuidesIndex,
});

function GuidesIndex() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Guides", "Гайды")}
        title={L("Learn every skill, step by step.", "Каждый навык — по шагам.")}
        subtitle={L("Free written guides with video and week-by-week programs.", "Бесплатные текстовые гайды с видео и планом по неделям.")}
      />
      <div className="mx-auto grid max-w-5xl gap-4 px-4 pb-20 sm:grid-cols-2 sm:px-6 lg:px-8">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            to="/guides/$slug"
            params={{ slug: g.slug }}
            className="group hover-lift flex items-start gap-3 rounded-2xl border border-border bg-card p-5 transition hover:border-border-strong hover:shadow-[var(--shadow-card)]"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--gradient-primary)] text-primary-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold tracking-tight">{lang === "ru" ? g.titleRu : g.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{lang === "ru" ? g.introRu : g.intro}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                {L("Read guide", "Читать гайд")} <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </SiteLayout>
  );
}
