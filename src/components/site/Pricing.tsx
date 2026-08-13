import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useI18n } from "@/i18n/i18n";
import { formatPrice, CALISTS_PLANS, type Currency, type BillingPeriod } from "@/lib/plans";
import { supabase } from "@/integrations/supabase/client";
import { CheckoutDialog } from "@/components/site/CheckoutDialog";

export function Pricing() {
  const { t, lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [currency, setCurrency] = useState<Currency>(lang === "ru" ? "UZS" : "USD");
  const [period, setPeriod] = useState<BillingPeriod>("1m");
  const [signedIn, setSignedIn] = useState(false);
  const [checkout, setCheckout] = useState<"pro" | "elite" | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
  }, []);

  const startCheckout = (plan: "pro" | "elite") => {
    if (!signedIn) {
      sessionStorage.setItem("pending_plan", plan);
      window.location.href = `/auth?plan=${plan}`;
      return;
    }
    setCheckout(plan);
  };

  const periodSuffix =
    period === "1m" ? L("/ month", "/ месяц") : period === "6m" ? L("/ 6 months", "/ 6 месяцев") : L("/ 12 months", "/ 12 месяцев");

  const plans = [
    {
      slug: "starter",
      name: t("price.starter"),
      price: t("price.free"),
      period: t("price.forever"),
      desc: t("price.starter.d"),
      features: [
        t("price.f.starter.1"),
        t("price.f.starter.2"),
        t("price.f.starter.3"),
        t("price.f.starter.4"),
        t("price.f.starter.5"),
      ],
      cta: t("price.cta.starter"),
      highlight: false,
    },
    {
      slug: "pro",
      name: t("price.pro"),
      price: formatPrice(CALISTS_PLANS.pro[period].usd, currency),
      period: periodSuffix,
      desc: t("price.pro.d"),
      features: [
        t("price.f.pro.1"),
        t("price.f.pro.2"),
        t("price.f.pro.3"),
        t("price.f.pro.4"),
        t("price.f.pro.5"),
        t("price.f.pro.6"),
      ],
      cta: t("price.cta.pro"),
      highlight: true,
    },
    {
      slug: "elite",
      name: t("price.elite"),
      price: formatPrice(CALISTS_PLANS.elite[period].usd, currency),
      period: periodSuffix,
      desc: t("price.elite.d"),
      features: [
        t("price.f.elite.1"),
        t("price.f.elite.2"),
        t("price.f.elite.3"),
        t("price.f.elite.4"),
        t("price.f.elite.5"),
      ],
      cta: t("price.cta.elite"),
      highlight: false,
    },
  ];



  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            {t("price.eyebrow")}
          </p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="text-gradient">{t("price.title")}</span>
          </h2>
          <p className="mt-5 text-base text-muted-foreground">{t("price.lead")}</p>

          <div className="mt-8 inline-flex rounded-full border border-border bg-card p-1">
            {(["USD", "UZS"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                aria-pressed={currency === c}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  currency === c
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {c === "USD" ? "$ USD" : "UZS"}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {(["1m", "6m", "12m"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                aria-pressed={period === p}
                className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                  period === p
                    ? "border-primary bg-gradient-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {p === "1m" ? L("1 month", "1 месяц") : p === "6m" ? L("6 months", "6 месяцев") : L("12 months", "12 месяцев")}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className={`relative flex flex-col rounded-3xl border p-8 ${
                plan.highlight
                  ? "border-primary/40 bg-card shadow-[var(--shadow-glow-primary)]"
                  : "border-border bg-card"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
                  {t("price.popular")}
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {plan.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{plan.desc}</p>
              </div>

              <ul className="mt-8 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm">
                    <span
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                        plan.highlight
                          ? "bg-accent text-accent-foreground"
                          : "bg-secondary text-foreground"
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              {plan.slug === "starter" ? (
                <a
                  href="/auth"
                  className="mt-8 inline-flex w-full items-center justify-center rounded-full border border-border-strong px-6 py-3.5 text-sm font-semibold text-foreground transition-all hover:scale-[1.02] hover:bg-secondary"
                >
                  {plan.cta}
                </a>
              ) : (
                <div className="mt-8 space-y-2">
                  <button
                    type="button"
                    onClick={() => startCheckout(plan.slug as "pro" | "elite")}
                    className={`inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:scale-[1.02] ${
                      plan.highlight
                        ? "bg-gradient-primary text-primary-foreground shadow-[var(--shadow-glow-primary)]"
                        : "border border-border-strong text-foreground hover:bg-secondary"
                    }`}
                  >
                    {L("Pay with Click", "Оплатить через Click")} · {formatPrice(CALISTS_PLANS[plan.slug as "pro" | "elite"][period].usd, "UZS")}
                  </button>
                  <p className="text-center text-[11px] text-muted-foreground">
                    {L("QR-code payment · no refunds", "Оплата по QR-коду · возврата денег нет")}
                  </p>
                </div>
              )}

            </motion.div>
          ))}
        </div>
      </div>

      {checkout && (
        <CheckoutDialog
          open={Boolean(checkout)}
          onOpenChange={(v) => !v && setCheckout(null)}
          plan={checkout}
          period={period}
        />
      )}
    </section>
  );
}
