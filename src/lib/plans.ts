export const CALISTS_PLANS = {
  pro: { calists: 1000, days: 30, usd: 12 },
  elite: { calists: 3000, days: 30, usd: 29 },
} as const;
export type PlanTier = "starter" | "pro" | "elite";
