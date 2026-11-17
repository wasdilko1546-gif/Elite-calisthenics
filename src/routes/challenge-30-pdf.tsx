import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, FileText } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { c30t } from "@/lib/challenge30";

export const Route = createFileRoute("/challenge-30-pdf")({
  head: () => ({
    meta: [
      { title: "30-Day Challenge PDF tracker — Elite Calisthenics" },
      { name: "description", content: "A printable Elite 30-Day Challenge tracker with weekly reflections and a movement guide. Coming soon." },
      { property: "og:title", content: "30-Day Challenge PDF tracker — Elite Calisthenics" },
      { property: "og:description", content: "Printable 30-day calisthenics tracker. Coming soon." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PdfPage,
});

// Integration point: enable when a payment provider is configured.
const PAYMENTS_ENABLED = false;

function PdfPage() {
  const { fullLang: lang } = useI18n();
  const t = (k: string) => c30t(lang, k);
  return (
    <SiteLayout>
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 animate-fade-in">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{t("pdfEyebrow")}</p>
        <h1 className="mt-3 flex items-start gap-3 text-3xl font-black tracking-tight sm:text-5xl">
          <FileText className="mt-1 h-8 w-8 shrink-0 text-accent" />{t("pdfTitle")}
        </h1>
        <p className="mt-4 text-muted-foreground">{t("pdfDesc")}</p>
        <div className="mt-8 rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold">{t("pdfIncludes")}</h2>
          <ul className="mt-4 space-y-3">
            {["pdfF1", "pdfF2", "pdfF3", "pdfF4", "pdfF5"].map((k) => (
              <li key={k} className="flex gap-3 text-sm"><Check className="h-5 w-5 shrink-0 text-accent" />{t(k)}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="text-3xl font-black">{t("pdfPrice")}</span>
            <button type="button" disabled={!PAYMENTS_ENABLED} aria-describedby="pdf-unavailable"
              className="rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">
              {t("pdfBuy")}
            </button>
          </div>
          <p id="pdf-unavailable" className="mt-3 text-sm text-muted-foreground">{t("pdfUnavailable")}</p>
        </div>
        <Link to="/challenge-30" className="mt-6 inline-flex rounded-full border border-border px-6 py-3 text-sm font-bold hover:border-accent">{t("pdfBack")}</Link>
      </section>
    </SiteLayout>
  );
}
