CREATE TABLE public.duels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  opponent_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_slug text NOT NULL,
  target_reps integer NOT NULL DEFAULT 100,
  days integer NOT NULL DEFAULT 7,
  stake_calists integer NOT NULL DEFAULT 100,
  status text NOT NULL DEFAULT 'pending',
  accepted_at timestamptz,
  ends_at timestamptz,
  winner_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.duels TO authenticated;
GRANT ALL ON public.duels TO service_role;
ALTER TABLE public.duels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "duel participants can read" ON public.duels
  FOR SELECT TO authenticated
  USING (auth.uid() = challenger_id OR auth.uid() = opponent_id);

CREATE POLICY "challenger can create" ON public.duels
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = challenger_id AND challenger_id <> opponent_id);

CREATE POLICY "participants can update" ON public.duels
  FOR UPDATE TO authenticated
  USING (auth.uid() = challenger_id OR auth.uid() = opponent_id)
  WITH CHECK (auth.uid() = challenger_id OR auth.uid() = opponent_id);

CREATE OR REPLACE FUNCTION public.duel_scores(_duel_id uuid)
RETURNS TABLE(challenger_score integer, opponent_score integer)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE d public.duels;
  since timestamptz;
BEGIN
  SELECT * INTO d FROM public.duels WHERE id = _duel_id;
  IF d.id IS NULL THEN RAISE EXCEPTION 'Duel not found'; END IF;
  IF auth.uid() NOT IN (d.challenger_id, d.opponent_id) THEN RAISE EXCEPTION 'Not a participant'; END IF;
  since := COALESCE(d.accepted_at, d.created_at);
  SELECT COALESCE(SUM(CASE WHEN ws.user_id = d.challenger_id THEN ws.reps ELSE 0 END), 0)::int,
         COALESCE(SUM(CASE WHEN ws.user_id = d.opponent_id THEN ws.reps ELSE 0 END), 0)::int
    INTO challenger_score, opponent_score
    FROM public.workout_sets ws
   WHERE ws.exercise_slug = d.exercise_slug
     AND ws.created_at >= since
     AND ws.user_id IN (d.challenger_id, d.opponent_id);
  RETURN NEXT;
END; $$;

CREATE OR REPLACE FUNCTION public.finish_duel(_duel_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE d public.duels; cs int; os int; w uuid;
BEGIN
  SELECT * INTO d FROM public.duels WHERE id = _duel_id;
  IF d.id IS NULL THEN RAISE EXCEPTION 'Duel not found'; END IF;
  IF auth.uid() NOT IN (d.challenger_id, d.opponent_id) THEN RAISE EXCEPTION 'Not a participant'; END IF;
  IF d.status <> 'accepted' THEN RAISE EXCEPTION 'Duel is not active'; END IF;
  SELECT challenger_score, opponent_score INTO cs, os FROM public.duel_scores(_duel_id);
  IF cs >= d.target_reps AND cs >= os THEN w := d.challenger_id;
  ELSIF os >= d.target_reps AND os > cs THEN w := d.opponent_id;
  ELSIF d.ends_at IS NOT NULL AND d.ends_at < now() THEN
    w := CASE WHEN cs > os THEN d.challenger_id WHEN os > cs THEN d.opponent_id ELSE NULL END;
  ELSE
    RAISE EXCEPTION 'Duel not decided yet';
  END IF;
  UPDATE public.duels SET status = 'finished', winner_id = w WHERE id = _duel_id;
  IF w IS NOT NULL THEN
    UPDATE public.profiles SET calists_balance = calists_balance + d.stake_calists, updated_at = now()
      WHERE user_id = w;
  END IF;
  RETURN w;
END; $$;

CREATE OR REPLACE FUNCTION public.claim_season_reward(_season_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); s public.seasons; pr public.season_progress; bal int;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO s FROM public.seasons WHERE id = _season_id;
  IF s.id IS NULL THEN RAISE EXCEPTION 'Season not found'; END IF;
  SELECT * INTO pr FROM public.season_progress WHERE user_id = uid AND season_id = _season_id;
  IF pr.id IS NULL OR pr.points < s.point_goal THEN RAISE EXCEPTION 'Season goal not reached'; END IF;
  IF pr.reward_claimed THEN RAISE EXCEPTION 'Already claimed'; END IF;
  UPDATE public.season_progress SET reward_claimed = true, updated_at = now() WHERE id = pr.id;
  UPDATE public.profiles SET calists_balance = calists_balance + s.reward_calists, updated_at = now()
    WHERE user_id = uid RETURNING calists_balance INTO bal;
  RETURN bal;
END; $$;