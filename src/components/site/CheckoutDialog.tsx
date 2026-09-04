import { useEffect, useState } from "react";
import paymentQrAsset from "@/assets/click-payment-qr.jpg.asset.json";
import { Loader2, ShieldAlert, ExternalLink, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { CALISTS_PLANS, usdToUzs, type BillingPeriod } from "@/lib/plans";
import { buildClickPayUrl, CLICK_CONFIGURED, CLICK_DIRECT_PAY_URL } from "@/lib/click";
import { fmtNum } from "@/lib/titles";

type Plan = "pro" | "elite";

export function CheckoutDialog({
  open,
  onOpenChange,
  plan,
  period,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  plan: Plan;
  period: BillingPeriod;
}) {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);

  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payUrl, setPayUrl] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const cfg = CALISTS_PLANS[plan][period];
  const amountUzs = usdToUzs(cfg.usd);
  const periodLabel =
    period === "1m" ? L("1 month", "1 месяц") : period === "6m" ? L("6 months", "6 месяцев") : L("12 months", "12 месяцев");

  useEffect(() => {
    if (!open) {
      setAgreed(false);
      setPayUrl(null);
      setOrderId(null);
      setLoading(false);
      setCopied(false);
    }
  }, [open]);

  // Poll the order — as soon as Click confirms the payment, the plan is active.
  useEffect(() => {
    if (!orderId) return;
    const iv = setInterval(async () => {
      const { data } = await supabase.from("payments").select("status").eq("id", orderId).maybeSingle();
      if (data?.status === "paid") {
        clearInterval(iv);
        toast.success(L("Payment received — plan activated!", "Оплата получена — тариф активирован!"));
        onOpenChange(false);
        window.location.reload();
      }
    }, 5000);
    return () => clearInterval(iv);
  }, [orderId]);

  const createOrder = async () => {
    setLoading(true);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setLoading(false);
      toast.error(L("Please sign in first.", "Сначала войдите в аккаунт."));
      return;
    }
    const id = crypto.randomUUID();
    const { data, error } = await supabase
      .from("payments")
      .insert({
        id,
        merchant_trans_id: id,
        user_id: auth.user.id,
        plan,
        period,
        amount_uzs: amountUzs,
        amount_usd: cfg.usd,
        status: "pending",
      })
      .select("id")
      .single();
    setLoading(false);
    if (error || !data) {
      toast.error(error?.message ?? L("Could not create the order.", "Не удалось создать заказ."));
      return;
    }
    setOrderId(data.id);
    setPayUrl(
      CLICK_CONFIGURED
        ? buildClickPayUrl({
            amountUzs,
            merchantTransId: data.id,
            returnUrl: typeof window !== "undefined" ? `${window.location.origin}/app` : undefined,
          })
        : CLICK_DIRECT_PAY_URL,
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {payUrl
              ? L("Scan the QR code to pay", "Отсканируй QR-код для оплаты")
              : L(`Buy ${plan.toUpperCase()}`, `Покупка ${plan.toUpperCase()}`)}
          </DialogTitle>
          <DialogDescription>
            {plan.toUpperCase()} · {periodLabel} · {fmtNum(amountUzs)} UZS (${cfg.usd})
          </DialogDescription>
        </DialogHeader>

        {!payUrl ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-xs leading-relaxed">
              <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-destructive">
                <ShieldAlert className="h-4 w-4" />
                {L("No refunds", "Возврат средств не производится")}
              </div>
              <p className="mt-2 text-muted-foreground">
                {L(
                  "Digital subscription access is granted immediately after payment. All sales are final — the payment is non-refundable and cannot be cancelled or transferred.",
                  "Доступ к подписке открывается сразу после оплаты. Оплата является окончательной — возврат денег не производится, отменить или перенести платёж нельзя.",
                )}
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card p-4 text-xs">
              <Checkbox
                checked={agreed}
                onCheckedChange={(v) => setAgreed(v === true)}
                className="mt-0.5"
                aria-label={L("I agree", "Я согласен")}
              />
              <span className="text-muted-foreground">
                {L(
                  "I confirm my purchase and agree that the payment is non-refundable.",
                  "Я подтверждаю покупку и согласен, что возврата денег не будет.",
                )}
              </span>
            </label>

            <button
              disabled={!agreed || loading}
              onClick={createOrder}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-40"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {L("Pay with Click", "Оплатить через Click")} · {fmtNum(amountUzs)} UZS
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {!CLICK_CONFIGURED && (
              <div className="rounded-2xl border border-accent/40 bg-accent/10 p-3 text-[11px] text-muted-foreground">
                {L(
                  `This QR code opens the merchant Click payment page. Pay ${fmtNum(amountUzs)} UZS and your plan is enabled after confirmation.`,
                  `QR-код открывает страницу оплаты Click. Оплати ${fmtNum(amountUzs)} UZS — тариф включим после подтверждения.`,
                )}
              </div>
            )}
            <div className="mx-auto w-fit rounded-3xl border border-border bg-background p-2 shadow-[var(--shadow-card)] sm:p-3">
              <img
                src={paymentQrAsset.url}
                alt={L("Click payment QR code", "QR-код для оплаты через Click")}
                width={470}
                height={470}
                className="h-auto w-[min(72vw,250px)] object-contain sm:w-[270px]"
              />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              {L(
                "Open the Click app, scan the code and confirm the payment. Your plan activates automatically.",
                "Открой приложение Click, отсканируй код и подтверди оплату. Тариф активируется автоматически.",
              )}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <a
                href={payUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-primary px-4 py-2.5 text-xs font-bold text-primary-foreground"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {L("Open payment page", "Открыть страницу оплаты")}
              </a>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(payUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border-strong px-4 py-2.5 text-xs font-semibold hover:bg-secondary"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {L("Copy link", "Скопировать ссылку")}
              </button>
            </div>
            <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              {L("Waiting for payment confirmation…", "Ожидаем подтверждение оплаты…")}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
