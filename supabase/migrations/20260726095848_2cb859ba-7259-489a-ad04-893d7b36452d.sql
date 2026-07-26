CREATE TABLE public.payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL CHECK (plan IN ('pro','elite')),
  period TEXT NOT NULL CHECK (period IN ('1m','6m','12m')),
  amount_uzs BIGINT NOT NULL,
  amount_usd NUMERIC(10,2) NOT NULL,
  merchant_trans_id TEXT NOT NULL UNIQUE,
  click_trans_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','prepared','paid','cancelled','failed')),
  prepared_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  raw_prepare JSONB,
  raw_complete JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own payments"
  ON public.payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.tg_payments_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.tg_payments_updated_at();

CREATE INDEX idx_payments_user ON public.payments(user_id);
CREATE INDEX idx_payments_merchant_trans ON public.payments(merchant_trans_id);

-- Activate a paid subscription (called server-side with service role after Click Complete)
CREATE OR REPLACE FUNCTION public.activate_paid_subscription(_payment_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  p public.payments;
  days INT;
BEGIN
  SELECT * INTO p FROM public.payments WHERE id = _payment_id;
  IF p.id IS NULL THEN RAISE EXCEPTION 'Payment not found'; END IF;
  IF p.status <> 'paid' THEN RAISE EXCEPTION 'Payment not paid'; END IF;
  days := CASE p.period WHEN '1m' THEN 30 WHEN '6m' THEN 180 WHEN '12m' THEN 365 END;
  UPDATE public.profiles
    SET plan = p.plan,
        plan_expires_at = GREATEST(COALESCE(plan_expires_at, now()), now()) + (days || ' days')::interval,
        updated_at = now()
    WHERE user_id = p.user_id;
END; $$;