
-- Add trial tracking to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS trial_used BOOLEAN NOT NULL DEFAULT false;

-- Start 7-day trial (Pro features), one-time per user
CREATE OR REPLACE FUNCTION public.start_trial()
RETURNS public.profiles
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE p public.profiles;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  UPDATE public.profiles
     SET trial_used = true,
         trial_ends_at = now() + interval '7 days',
         plan = CASE WHEN plan = 'starter' THEN 'pro' ELSE plan END,
         plan_expires_at = CASE
           WHEN plan = 'starter' THEN now() + interval '7 days'
           ELSE plan_expires_at END,
         updated_at = now()
   WHERE user_id = auth.uid() AND trial_used = false
  RETURNING * INTO p;
  IF p.user_id IS NULL THEN RAISE EXCEPTION 'Trial already used'; END IF;
  RETURN p;
END;$$;
REVOKE EXECUTE ON FUNCTION public.start_trial() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.start_trial() TO authenticated;

-- Server-side price whitelist so client can't buy for less
CREATE OR REPLACE FUNCTION public.purchase_plan(_plan text, _period text)
RETURNS public.profiles
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  p public.profiles;
  cost INT;
  days INT;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF _plan NOT IN ('pro','elite') THEN RAISE EXCEPTION 'Invalid plan'; END IF;
  IF _period NOT IN ('1m','6m','12m') THEN RAISE EXCEPTION 'Invalid period'; END IF;

  cost := CASE
    WHEN _plan = 'pro'   AND _period = '1m'  THEN 100000
    WHEN _plan = 'pro'   AND _period = '6m'  THEN 510000
    WHEN _plan = 'pro'   AND _period = '12m' THEN 840000
    WHEN _plan = 'elite' AND _period = '1m'  THEN 300000
    WHEN _plan = 'elite' AND _period = '6m'  THEN 1530000
    WHEN _plan = 'elite' AND _period = '12m' THEN 2520000
  END;
  days := CASE _period WHEN '1m' THEN 30 WHEN '6m' THEN 180 WHEN '12m' THEN 365 END;

  UPDATE public.profiles
     SET calists_balance = calists_balance - cost,
         plan = _plan,
         plan_expires_at = GREATEST(COALESCE(plan_expires_at, now()), now()) + (days || ' days')::interval,
         updated_at = now()
   WHERE user_id = auth.uid() AND calists_balance >= cost
  RETURNING * INTO p;
  IF p.user_id IS NULL THEN RAISE EXCEPTION 'Insufficient Calists'; END IF;
  RETURN p;
END;$$;
REVOKE EXECUTE ON FUNCTION public.purchase_plan(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purchase_plan(text,text) TO authenticated;

-- Helper: is the current user on effective Pro or Elite (respects trial + expiry)
CREATE OR REPLACE FUNCTION public.current_effective_plan()
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT CASE
    WHEN p.user_id IS NULL THEN 'starter'
    WHEN p.plan_expires_at IS NULL OR p.plan_expires_at < now() THEN 'starter'
    ELSE p.plan
  END
  FROM public.profiles p WHERE p.user_id = auth.uid();
$$;
REVOKE EXECUTE ON FUNCTION public.current_effective_plan() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_effective_plan() TO authenticated;

-- AI trainer chat storage (Pro/Elite only, enforced in server function)
CREATE TABLE IF NOT EXISTS public.ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user','assistant','system')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.ai_messages TO authenticated;
GRANT ALL ON public.ai_messages TO service_role;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own ai msgs read" ON public.ai_messages FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own ai msgs write" ON public.ai_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own ai msgs delete" ON public.ai_messages FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_user_created ON public.ai_messages(user_id, created_at);
