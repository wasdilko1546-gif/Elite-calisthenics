import { createFileRoute } from "@tanstack/react-router";
import { createHash } from "crypto";

/** Click.uz PREPARE endpoint (action = 0). */
export const Route = createFileRoute("/api/public/click/prepare")({
  server: {
    handlers: {
      POST: async ({ request }) => handleClick(request, 0),
    },
  },
});

export async function readParams(request: Request): Promise<Record<string, string>> {
  const ct = request.headers.get("content-type") ?? "";
  const raw = await request.text();
  if (ct.includes("application/json")) {
    try {
      const j = JSON.parse(raw) as Record<string, unknown>;
      return Object.fromEntries(Object.entries(j).map(([k, v]) => [k, String(v ?? "")]));
    } catch {
      return {};
    }
  }
  return Object.fromEntries(new URLSearchParams(raw).entries());
}

export function verifySign(p: Record<string, string>, action: 0 | 1, secret: string) {
  const base =
    action === 0
      ? `${p["click_trans_id"]}${p["service_id"]}${secret}${p["merchant_trans_id"]}${p["amount"]}${p["action"]}${p["sign_time"]}`
      : `${p["click_trans_id"]}${p["service_id"]}${secret}${p["merchant_trans_id"]}${p["merchant_prepare_id"]}${p["amount"]}${p["action"]}${p["sign_time"]}`;
  return createHash("md5").update(base).digest("hex") === (p["sign_string"] ?? "").toLowerCase();
}

export async function handleClick(request: Request, action: 0 | 1) {
  const secret = process.env["CLICK_SECRET_KEY"];
  const p = await readParams(request);
  const base = {
    click_trans_id: Number(p["click_trans_id"] ?? 0),
    merchant_trans_id: p["merchant_trans_id"] ?? "",
  };
  const fail = (error: number, note: string) => Response.json({ ...base, error, error_note: note });

  if (!secret) return fail(-9, "Merchant not configured");
  if (!verifySign(p, action, secret)) return fail(-1, "SIGN CHECK FAILED");

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: payment } = await supabaseAdmin
    .from("payments")
    .select("*")
    .eq("merchant_trans_id", base.merchant_trans_id)
    .maybeSingle();

  if (!payment) return fail(-5, "Order not found");
  if (Math.round(Number(p["amount"] ?? 0)) !== Number(payment.amount_uzs)) return fail(-2, "Incorrect amount");
  if (payment.status === "cancelled") return fail(-9, "Transaction cancelled");

  if (action === 0) {
    const prepareId = Math.floor(Date.now() / 1000);
    await supabaseAdmin
      .from("payments")
      .update({
        status: "prepared",
        click_trans_id: String(base.click_trans_id),
        prepared_at: new Date().toISOString(),
        raw_prepare: p,
      })
      .eq("id", payment.id);
    return Response.json({ ...base, merchant_prepare_id: prepareId, error: 0, error_note: "Success" });
  }

  // COMPLETE
  if (Number(p["error"] ?? 0) < 0) {
    await supabaseAdmin
      .from("payments")
      .update({ status: "cancelled", raw_complete: p })
      .eq("id", payment.id);
    return fail(-9, "Transaction cancelled");
  }

  if (payment.status !== "paid") {
    await supabaseAdmin
      .from("payments")
      .update({ status: "paid", paid_at: new Date().toISOString(), raw_complete: p })
      .eq("id", payment.id);
    const { error: rpcError } = await supabaseAdmin.rpc("activate_paid_subscription", {
      _payment_id: payment.id,
    });
    if (rpcError) return fail(-9, "Activation failed");
  }

  return Response.json({
    ...base,
    merchant_confirm_id: Math.floor(Date.now() / 1000),
    error: 0,
    error_note: "Success",
  });
}
