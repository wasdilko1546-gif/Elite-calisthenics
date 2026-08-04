ALTER TABLE public.seasons
  ADD COLUMN IF NOT EXISTS name_ru text,
  ADD COLUMN IF NOT EXISTS description_ru text;

CREATE OR REPLACE FUNCTION public.sync_season_progress()
RETURNS TABLE(season_id uuid, points integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE uid uuid := auth.uid(); s record; pts int;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  FOR s IN SELECT * FROM public.seasons LOOP
    SELECT COALESCE(SUM(ws.reps), 0)::int INTO pts
      FROM public.workout_sets ws
     WHERE ws.user_id = uid
       AND ws.created_at BETWEEN s.starts_at AND s.ends_at;
    INSERT INTO public.season_progress (user_id, season_id, points)
      VALUES (uid, s.id, pts)
      ON CONFLICT (user_id, season_id)
      DO UPDATE SET points = GREATEST(public.season_progress.points, EXCLUDED.points), updated_at = now();
    season_id := s.id;
    points := pts;
    RETURN NEXT;
  END LOOP;
END; $$;