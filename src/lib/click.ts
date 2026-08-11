/**
 * Click.uz payment configuration (public values only — service_id / merchant_id
 * are not secrets). The secret key lives server-side as CLICK_SECRET_KEY.
 */
export const CLICK = {
  serviceId: (import.meta.env.VITE_CLICK_SERVICE_ID as string | undefined) ?? "",
  merchantId: (import.meta.env.VITE_CLICK_MERCHANT_ID as string | undefined) ?? "",
};

export const CLICK_CONFIGURED = Boolean(CLICK.serviceId && CLICK.merchantId);

/** Direct Click payment page provided by the merchant (works without API credentials). */
export const CLICK_DIRECT_PAY_URL = "https://indoor.click.uz/pay?id=0109709t=0";

/** Build the my.click.uz payment link that the QR code encodes. */
export function buildClickPayUrl(opts: {
  amountUzs: number;
  merchantTransId: string;
  returnUrl?: string;
}) {
  const p = new URLSearchParams({
    service_id: CLICK.serviceId,
    merchant_id: CLICK.merchantId,
    amount: String(opts.amountUzs),
    transaction_param: opts.merchantTransId,
  });
  if (opts.returnUrl) p.set("return_url", opts.returnUrl);
  return `https://my.click.uz/services/pay?${p.toString()}`;
}
