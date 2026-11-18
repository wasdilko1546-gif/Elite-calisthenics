CREATE TABLE public.xp_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  source text NOT NULL,
  source_key text NOT NULL,
  xp integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, source_key)
);
GRANT SELECT ON public.xp_events TO authenticated;
GRANT ALL ON public.xp_events TO service_role;
ALTER TABLE public.xp_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own xp read" ON public.xp_events FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.skill_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  step_id text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, step_id)
);
GRANT SELECT ON public.skill_progress TO authenticated;
GRANT ALL ON public.skill_progress TO service_role;
ALTER TABLE public.skill_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own skills read" ON public.skill_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.daily_challenge_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  day date NOT NULL,
  challenge_id text NOT NULL,
  difficulty text NOT NULL,
  xp integer NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, day)
);
GRANT SELECT ON public.daily_challenge_completions TO authenticated;
GRANT ALL ON public.daily_challenge_completions TO service_role;
ALTER TABLE public.daily_challenge_completions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own daily read" ON public.daily_challenge_completions FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.toggle_skill_step(_step_id text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF _step_id !~ '^(muscle-up|planche|front-lever|handstand|human-flag|back-lever|l-sit|v-sit)-[bia][1-3]$' THEN
    RAISE EXCEPTION 'Invalid step';
  END IF;
  IF EXISTS (SELECT 1 FROM skill_progress WHERE user_id = uid AND step_id = _step_id) THEN
    DELETE FROM skill_progress WHERE user_id = uid AND step_id = _step_id;
    RETURN false;
  END IF;
  INSERT INTO skill_progress (user_id, step_id) VALUES (uid, _step_id);
  -- XP once per step forever (unchecking does not allow farming)
  INSERT INTO xp_events (user_id, source, source_key, xp)
  VALUES (uid, 'skill', 'skill:' || _step_id,
    CASE substring(_step_id from '-([bia])[1-3]$') WHEN 'b' THEN 40 WHEN 'i' THEN 80 ELSE 150 END)
  ON CONFLICT (user_id, source_key) DO NOTHING;
  RETURN true;
END $$;

CREATE OR REPLACE FUNCTION public.complete_daily_challenge(_difficulty text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); v_xp int; v_id text;
  ids text[] := ARRAY['pullups','pushups','core','skill','mobility','legs','dips','hollow','handstand','recovery'];
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  v_xp := CASE _difficulty WHEN 'easy' THEN 30 WHEN 'medium' THEN 50 WHEN 'hard' THEN 70 WHEN 'recovery' THEN 30 ELSE NULL END;
  IF v_xp IS NULL THEN RAISE EXCEPTION 'Invalid difficulty'; END IF;
  v_id := ids[1 + ((CURRENT_DATE - DATE '2026-01-01') % 10)];
  INSERT INTO daily_challenge_completions (user_id, day, challenge_id, difficulty, xp)
  VALUES (uid, CURRENT_DATE, v_id, _difficulty, v_xp)
  ON CONFLICT (user_id, day) DO NOTHING;
  IF NOT FOUND THEN RETURN 0; END IF;
  INSERT INTO xp_events (user_id, source, source_key, xp)
  VALUES (uid, 'daily', 'daily:' || CURRENT_DATE::text, v_xp)
  ON CONFLICT (user_id, source_key) DO NOTHING;
  RETURN v_xp;
END $$;

CREATE OR REPLACE FUNCTION public.get_my_athlete_xp()
RETURNS TABLE(total_xp integer, events_xp integer, workouts_xp integer, achievements_xp integer, streak_xp integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); v_streak int;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT COALESCE(SUM(xp),0)::int INTO events_xp FROM xp_events WHERE user_id = uid;
  SELECT (COUNT(*) * 20)::int INTO workouts_xp FROM workouts WHERE user_id = uid AND ended_at IS NOT NULL;
  SELECT (COUNT(*) * 30)::int INTO achievements_xp FROM user_achievements WHERE user_id = uid;
  -- consistency: 10 XP per distinct training week (max one reward per week)
  SELECT COUNT(DISTINCT date_trunc('week', started_at)) INTO v_streak FROM workouts WHERE user_id = uid AND ended_at IS NOT NULL;
  streak_xp := v_streak * 10;
  total_xp := events_xp + workouts_xp + achievements_xp + streak_xp;
  RETURN NEXT;
END $$;

REVOKE ALL ON FUNCTION public.toggle_skill_step(text), public.complete_daily_challenge(text), public.get_my_athlete_xp() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.toggle_skill_step(text), public.complete_daily_challenge(text), public.get_my_athlete_xp() TO authenticated;

CREATE OR REPLACE FUNCTION public.check_and_unlock_achievements()
 RETURNS TABLE(achievement_id text, calists_awarded integer)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  uid uuid := auth.uid();
  v_workouts int; v_total_reps int; v_calists int; v_plan text; v_variety int; v_max_session int; v_streak int;
  v_pullups int; v_skill_steps int; v_daily int;
  a record; qualifies boolean;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT COUNT(*) INTO v_workouts FROM public.workouts WHERE user_id = uid AND ended_at IS NOT NULL;
  SELECT COALESCE(SUM(reps), 0) INTO v_total_reps FROM public.workout_sets WHERE user_id = uid;
  SELECT calists_balance, plan INTO v_calists, v_plan FROM public.profiles WHERE user_id = uid;
  SELECT COUNT(DISTINCT exercise_slug) INTO v_variety FROM public.workout_sets WHERE user_id = uid;
  SELECT COALESCE(MAX(s), 0) INTO v_max_session FROM (SELECT SUM(reps) AS s FROM public.workout_sets WHERE user_id = uid GROUP BY workout_id) t;
  SELECT COALESCE(MAX(reps),0) INTO v_pullups FROM public.workout_sets WHERE user_id = uid AND exercise_slug ILIKE '%pull%up%';
  SELECT COUNT(*) INTO v_skill_steps FROM public.skill_progress WHERE user_id = uid;
  SELECT COUNT(*) INTO v_daily FROM public.daily_challenge_completions WHERE user_id = uid;
  WITH days AS (SELECT DISTINCT date(started_at) AS d FROM public.workouts WHERE user_id = uid AND ended_at IS NOT NULL),
  numbered AS (SELECT d, row_number() OVER (ORDER BY d DESC) AS rn FROM days)
  SELECT COUNT(*) INTO v_streak FROM numbered WHERE d = (CURRENT_DATE - (rn - 1) * INTERVAL '1 day')::date;

  FOR a IN SELECT * FROM public.achievements LOOP
    qualifies := CASE
      WHEN a.condition_type = 'workouts_count' THEN v_workouts >= a.condition_value
      WHEN a.condition_type = 'total_reps' THEN v_total_reps >= a.condition_value
      WHEN a.condition_type = 'calists_total' THEN v_calists >= a.condition_value
      WHEN a.condition_type = 'streak' THEN v_streak >= a.condition_value
      WHEN a.condition_type = 'plan_pro' THEN v_plan IN ('pro','elite')
      WHEN a.condition_type = 'plan_elite' THEN v_plan = 'elite'
      WHEN a.condition_type = 'exercise_variety' THEN v_variety >= a.condition_value
      WHEN a.condition_type = 'session_reps' THEN v_max_session >= a.condition_value
      WHEN a.condition_type = 'pullups_best' THEN v_pullups >= a.condition_value
      WHEN a.condition_type = 'skill_steps' THEN v_skill_steps >= a.condition_value
      WHEN a.condition_type = 'daily_challenges' THEN v_daily >= a.condition_value
      WHEN a.condition_type LIKE 'skill:%' THEN (SELECT COUNT(*) FROM public.skill_progress sp WHERE sp.user_id = uid AND sp.step_id LIKE substring(a.condition_type from 7) || '-%') >= a.condition_value
      ELSE false
    END;
    IF qualifies AND NOT EXISTS (SELECT 1 FROM public.user_achievements ua WHERE ua.user_id = uid AND ua.achievement_id = a.id) THEN
      INSERT INTO public.user_achievements (user_id, achievement_id) VALUES (uid, a.id);
      IF a.calists_reward > 0 THEN
        UPDATE public.profiles SET calists_balance = calists_balance + a.calists_reward, updated_at = now() WHERE user_id = uid;
      END IF;
      achievement_id := a.id; calists_awarded := a.calists_reward; RETURN NEXT;
    END IF;
  END LOOP;
END;
$function$;

INSERT INTO public.achievements (id, name_en, name_ru, description_en, description_ru, icon, calists_reward, condition_type, condition_value) VALUES
('pullup_1','First Pull-up','Первое подтягивание','Log a set with at least 1 pull-up','Запиши подход хотя бы с 1 подтягиванием','Trophy',10,'pullups_best',1),
('pullup_10','10 Pull-ups','10 подтягиваний','10 pull-ups in one set','10 подтягиваний за один подход','Trophy',30,'pullups_best',10),
('pullup_20','20 Pull-ups','20 подтягиваний','20 pull-ups in one set','20 подтягиваний за один подход','Trophy',60,'pullups_best',20),
('pullup_30','30 Pull-ups','30 подтягиваний','30 pull-ups in one set','30 подтягиваний за один подход','Trophy',100,'pullups_best',30),
('skill_muscleup','First Muscle-up','Первый выход силой','Complete all Muscle-up steps','Пройди все шаги выхода силой','Award',80,'skill:muscle-up',9),
('skill_handstand','First Handstand','Первая стойка на руках','Complete all Handstand steps','Пройди все шаги стойки на руках','Award',80,'skill:handstand',9),
('skill_planche','First Planche','Первый планш','Complete all Planche steps','Пройди все шаги планша','Award',150,'skill:planche',9),
('skill_frontlever_b','Front Lever Beginner','Передний вис: начало','Complete 3 Front Lever steps','Пройди 3 шага переднего виса','Award',30,'skill:front-lever',3),
('daily_7','7 Daily Challenges','7 ежедневных заданий','Complete 7 daily challenges','Выполни 7 ежедневных заданий','Flame',40,'daily_challenges',7)
ON CONFLICT (id) DO NOTHING;