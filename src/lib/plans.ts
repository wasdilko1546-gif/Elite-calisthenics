// Server-side prices are authoritative (see purchase_plan RPC). Keep in sync.
export const CALISTS_PLANS = {
  pro: {
    "1m":  { calists: 100_000,   days: 30,  usd: 4.99  },
    "6m":  { calists: 510_000,   days: 180, usd: 24.99 },
    "12m": { calists: 840_000,   days: 365, usd: 39.99 },
  },
  elite: {
    "1m":  { calists: 300_000,   days: 30,  usd: 12.99 },
    "6m":  { calists: 1_530_000, days: 180, usd: 64.99 },
    "12m": { calists: 2_520_000, days: 365, usd: 99.99 },
  },
} as const;
export type PlanTier = "starter" | "pro" | "elite";
export type BillingPeriod = "1m" | "6m" | "12m";

/** Fixed display rate used for UZS pricing (payments are charged in UZS via Click). */
export const UZS_PER_USD = 12_600;
export type Currency = "USD" | "UZS";

/** Round to the nearest 1 000 so UZS prices look like real prices. */
export function usdToUzs(usd: number) {
  return Math.round((usd * UZS_PER_USD) / 1000) * 1000;
}

export function formatPrice(usd: number, currency: Currency) {
  if (currency === "USD") return `$${usd.toFixed(2)}`;
  return `${usdToUzs(usd).toLocaleString("ru-RU")} UZS`;
}


export const ELITE_CONTACT = {
  telegram: "schwarzenegger5",
  telegramUrl: "https://t.me/schwarzenegger5",
  phone: "+998 50 666 90 24",
  phoneHref: "tel:+998506669024",
};
