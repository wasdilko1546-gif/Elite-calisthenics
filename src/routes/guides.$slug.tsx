import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { GUIDES } from "@/data/guides";
import { useI18n } from "@/i18n/i18n";
import { ArrowLeft, Play, Check } from "lucide-react";

export const Route = createFileRoute("/guides/$slug")({
  head: ({ params }) => {
    const g = GUIDES.find((x) => x.slug === params.slug);
    const title = g ? `${g.title} — Calisthenics Pro` : "Guide — Calisthenics Pro";
    const desc = g?.intro ?? "Calisthenics guide.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        ...(g ? [{ property: "og:image", content: `https://img.youtube.com/vi/${g.videoId}/maxresdefault.jpg` }] : []),
      ],
      links: [{ rel: "canonical", href: `/guides/${params.slug}` }],
    };
  },
  notFoundComponent: () => (
    <SiteLayout>
      <PageHeader title="Guide not found" />
    </SiteLayout>
  ),
  component: GuideDetail,
});

function GuideDetail() {
  const { slug } = Route.useParams();
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const g = GUIDES.find((x) => x.slug === slug);
  if (!g) {
    return (
      <SiteLayout>
        <PageHeader title={L("Guide not found", "Гайд не найден")} />
        <div className="mx-auto max-w-3xl px-4 py-12">
          <Link to="/guides" className="text-sm text-accent hover:underline">← {L("All guides", "Все гайды")}</Link>
        </div>
      </SiteLayout>
    );
  }
  const title = lang === "ru" ? g.titleRu : g.title;
  const intro = lang === "ru" ? g.introRu : g.intro;
  const tips = lang === "ru" ? g.tipsRu : g.tips;
  return (
    <SiteLayout>
      <header className="relative pt-32 pb-8 sm:pt-40">
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)", opacity: 0.5 }} />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link to="/guides" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> {L("All guides", "Все гайды")}
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            <span className="text-gradient">{title}</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">{intro}</p>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-8 px-4 pb-24 sm:px-6 lg:px-8">
        <div className="aspect-video overflow-hidden rounded-2xl border border-border bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${g.videoId}`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>

        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Play className="h-5 w-5 text-accent" /> {L("Weekly program", "Программа по неделям")}
          </h2>
          <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
            {g.program.map((p) => (
              <li key={p.week} className="grid grid-cols-[80px_1fr] items-center gap-3 px-5 py-3">
                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-center text-[10px] font-bold uppercase tracking-wider text-accent">
                  {L("Week", "Неделя")} {p.week}
                </span>
                <span className="text-sm">{lang === "ru" ? p.focusRu : p.focus}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-accent/30 bg-card p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-accent">{L("Key tips", "Ключевые советы")}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {tips.map((t) => (
              <li key={t} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{t}</li>
            ))}
          </ul>
        </section>

        <Link
          to="/level-test"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-bold text-primary-foreground"
        >
          {L("Test your level & get a program", "Тест уровня + программа")}
        </Link>
      </div>
    </SiteLayout>
  );
}
