import { Dumbbell, Instagram, Twitter, Youtube } from "lucide-react";
import { useI18n } from "@/i18n/i18n";

export function Footer() {
  const { t } = useI18n();
  const cols = [
    {
      title: t("footer.col.product"),
      links: [t("nav.programs"), t("features.ai.t"), t("nav.exercises"), t("features.an.t"), "Mobile"],
    },
    {
      title: t("footer.col.company"),
      links: ["About", "Coaches", "Careers", "Press", "Contact"],
    },
    {
      title: t("footer.col.resources"),
      links: ["Blog", "Help", "Community", "Affiliate"],
    },
    {
      title: t("footer.col.legal"),
      links: ["Privacy", "Terms", "Cookies", "Disclaimers"],
    },
  ];

  return (
    <footer className="relative border-t border-border pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-primary)]">
                <Dumbbell className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-sm font-bold tracking-tight">CALISTHENICS</span>
                <span className="text-[10px] font-semibold tracking-[0.3em] text-accent">
                  PRO
                </span>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("footer.tagline")}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {[Instagram, Twitter, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social"
                  className="grid h-10 w-10 place-items-center rounded-full border border-border transition-colors hover:border-accent hover:text-accent"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {cols.map((c) => (
              <div key={c.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
                  {c.title}
                </p>
                <ul className="mt-4 space-y-3">
                  {c.links.map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-border pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </p>
          <p className="text-xs text-muted-foreground">{t("footer.craft")}</p>
        </div>
      </div>
    </footer>
  );
}
