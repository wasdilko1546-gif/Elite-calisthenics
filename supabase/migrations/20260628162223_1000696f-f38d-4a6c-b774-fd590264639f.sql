
-- Reviews
CREATE TABLE public.reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  content TEXT NOT NULL CHECK (length(content) BETWEEN 4 AND 600),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reviews public read" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Users insert own reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own reviews" ON public.reviews FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users delete own reviews" ON public.reviews FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Share rewards log
CREATE TABLE public.share_rewards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.share_rewards TO authenticated;
GRANT ALL ON public.share_rewards TO service_role;
ALTER TABLE public.share_rewards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own share rewards" ON public.share_rewards FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.claim_share_reward()
RETURNS TABLE(awarded INT, new_balance INT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  uid UUID := auth.uid();
  last_at TIMESTAMPTZ;
  bal INT;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT MAX(awarded_at) INTO last_at FROM public.share_rewards WHERE user_id = uid;
  IF last_at IS NOT NULL AND last_at > now() - interval '24 hours' THEN
    SELECT calists_balance INTO bal FROM public.profiles WHERE user_id = uid;
    awarded := 0; new_balance := bal; RETURN NEXT; RETURN;
  END IF;
  INSERT INTO public.share_rewards (user_id) VALUES (uid);
  UPDATE public.profiles SET calists_balance = calists_balance + 100, updated_at = now()
    WHERE user_id = uid RETURNING calists_balance INTO bal;
  awarded := 100; new_balance := bal; RETURN NEXT;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.claim_share_reward() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_share_reward() TO authenticated;

-- Reset achievements cycle (clear user_achievements so they can be earned again)
CREATE OR REPLACE FUNCTION public.reset_achievements_cycle()
RETURNS INT
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE uid UUID := auth.uid(); cnt INT;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  DELETE FROM public.user_achievements WHERE user_id = uid;
  GET DIAGNOSTICS cnt = ROW_COUNT;
  RETURN cnt;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.reset_achievements_cycle() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reset_achievements_cycle() TO authenticated;
