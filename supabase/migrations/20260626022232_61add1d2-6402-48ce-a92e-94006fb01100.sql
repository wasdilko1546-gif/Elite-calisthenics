-- Leaderboard: let authenticated users read other profiles' public stats
CREATE POLICY "leaderboard read"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- Achievements catalog
CREATE TABLE public.achievements (
  id text PRIMARY KEY,
  name_en text NOT NULL,
  name_ru text NOT NULL,
  description_en text NOT NULL,
  description_ru text NOT NULL,
  icon text NOT NULL,
  calists_reward integer NOT NULL DEFAULT 0,
  condition_type text NOT NULL,
  condition_value integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.achievements TO authenticated, anon;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "achievements public read" ON public.achievements FOR SELECT USING (true);

-- Per-user unlocks
CREATE TABLE public.user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id text NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, achievement_id)
);
GRANT SELECT, INSERT ON public.user_achievements TO authenticated;
GRANT ALL ON public.user_achievements TO service_role;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own unlocks select" ON public.user_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own unlocks insert" ON public.user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Seed achievements (16)
INSERT INTO public.achievements (id, name_en, name_ru, description_en, description_ru, icon, calists_reward, condition_type, condition_value) VALUES
('first_workout','First workout','Первая тренировка','Complete your very first session.','Заверши свою первую сессию.','dumbbell',20,'workouts_count',1),
('ten_workouts','10 workouts','10 тренировок','Complete 10 workouts.','Заверши 10 тренировок.','dumbbell',50,'workouts_count',10),
('fifty_workouts','50 workouts','50 тренировок','Complete 50 workouts.','Заверши 50 тренировок.','dumbbell',150,'workouts_count',50),
('hundred_workouts','100 workouts','100 тренировок','Complete 100 workouts.','Заверши 100 тренировок.','trophy',300,'workouts_count',100),
('hundred_reps','100 reps total','100 повторений','Log 100 total reps.','Запиши 100 повторений в сумме.','flame',20,'total_reps',100),
('thousand_reps','1000 reps total','1000 повторений','Log 1000 total reps.','Запиши 1000 повторений.','flame',75,'total_reps',1000),
('five_k_reps','5000 reps','5000 повторений','Log 5000 total reps.','Запиши 5000 повторений.','flame',200,'total_reps',5000),
('coin_collector','Coin collector','Коллекционер','Reach 500 Calists.','Набери 500 Calists.','coins',0,'calists_total',500),
('coin_baron','Coin baron','Барон валюты','Reach 2000 Calists.','Набери 2000 Calists.','coins',0,'calists_total',2000),
('streak_3','3-day streak','Серия 3 дня','Train 3 days in a row.','Тренируйся 3 дня подряд.','flame',30,'streak',3),
('streak_7','Week of discipline','Неделя дисциплины','7-day training streak.','Серия 7 дней подряд.','flame',100,'streak',7),
('streak_30','Month of discipline','Месяц дисциплины','30-day training streak.','Серия 30 дней подряд.','trophy',500,'streak',30),
('pro_unlocked','Pro athlete','Pro атлет','Activate the Pro plan.','Активируй тариф Pro.','sparkles',0,'plan_pro',1),
('elite_unlocked','Elite athlete','Elite атлет','Activate the Elite plan.','Активируй тариф Elite.','sparkles',0,'plan_elite',1),
('explorer','Bar explorer','Исследователь турника','Use 5 different exercises in your sessions.','Используй 5 разных упражнений.','dumbbell',40,'exercise_variety',5),
('volume_session','Big session','Большая сессия','200 reps in a single workout.','200 повторений за одну тренировку.','flame',60,'session_reps',200);

-- Achievement check / unlock RPC
CREATE OR REPLACE FUNCTION public.check_and_unlock_achievements()
RETURNS TABLE (achievement_id text, calists_awarded integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  v_workouts int;
  v_total_reps int;
  v_calists int;
  v_plan text;
  v_variety int;
  v_max_session int;
  v_streak int;
  a record;
  qualifies boolean;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT COUNT(*) INTO v_workouts FROM public.workouts WHERE user_id = uid AND ended_at IS NOT NULL;
  SELECT COALESCE(SUM(reps), 0) INTO v_total_reps FROM public.workout_sets WHERE user_id = uid;
  SELECT calists_balance, plan INTO v_calists, v_plan FROM public.profiles WHERE user_id = uid;
  SELECT COUNT(DISTINCT exercise_slug) INTO v_variety FROM public.workout_sets WHERE user_id = uid;
  SELECT COALESCE(MAX(s), 0) INTO v_max_session FROM (
    SELECT SUM(reps) AS s FROM public.workout_sets WHERE user_id = uid GROUP BY workout_id
  ) t;

  WITH days AS (
    SELECT DISTINCT date(started_at) AS d
    FROM public.workouts
    WHERE user_id = uid AND ended_at IS NOT NULL
  ),
  numbered AS (
    SELECT d, row_number() OVER (ORDER BY d DESC) AS rn FROM days
  )
  SELECT COUNT(*) INTO v_streak
  FROM numbered
  WHERE d = (CURRENT_DATE - (rn - 1) * INTERVAL '1 day')::date;

  FOR a IN SELECT * FROM public.achievements LOOP
    qualifies := CASE a.condition_type
      WHEN 'workouts_count' THEN v_workouts >= a.condition_value
      WHEN 'total_reps' THEN v_total_reps >= a.condition_value
      WHEN 'calists_total' THEN v_calists >= a.condition_value
      WHEN 'streak' THEN v_streak >= a.condition_value
      WHEN 'plan_pro' THEN v_plan IN ('pro','elite')
      WHEN 'plan_elite' THEN v_plan = 'elite'
      WHEN 'exercise_variety' THEN v_variety >= a.condition_value
      WHEN 'session_reps' THEN v_max_session >= a.condition_value
      ELSE false
    END;

    IF qualifies AND NOT EXISTS (SELECT 1 FROM public.user_achievements WHERE user_id = uid AND achievement_id = a.id) THEN
      INSERT INTO public.user_achievements (user_id, achievement_id) VALUES (uid, a.id);
      IF a.calists_reward > 0 THEN
        UPDATE public.profiles SET calists_balance = calists_balance + a.calists_reward, updated_at = now() WHERE user_id = uid;
      END IF;
      achievement_id := a.id;
      calists_awarded := a.calists_reward;
      RETURN NEXT;
    END IF;
  END LOOP;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_and_unlock_achievements() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_and_unlock_achievements() TO authenticated;