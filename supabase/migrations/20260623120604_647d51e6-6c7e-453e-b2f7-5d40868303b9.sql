
-- Profiles
CREATE TABLE public.profiles (
  user_id UUID NOT NULL PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  display_name TEXT,
  calists_balance INT NOT NULL DEFAULT 0,
  plan TEXT NOT NULL DEFAULT 'starter',
  plan_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile select" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Roles
CREATE TYPE public.app_role AS ENUM ('admin','user');
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role);
$$;

-- Workouts
CREATE TABLE public.workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  program_slug TEXT,
  name TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workouts TO authenticated;
GRANT ALL ON public.workouts TO service_role;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own workouts" ON public.workouts FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

CREATE TABLE public.workout_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  exercise_slug TEXT NOT NULL,
  reps INT NOT NULL DEFAULT 0,
  weight NUMERIC DEFAULT 0,
  rest_seconds INT DEFAULT 0,
  order_index INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workout_sets TO authenticated;
GRANT ALL ON public.workout_sets TO service_role;
ALTER TABLE public.workout_sets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own sets" ON public.workout_sets FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

-- Recovery logs
CREATE TABLE public.recovery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  sleep_hours NUMERIC,
  nutrition_score INT,
  wellbeing INT,
  muscle_fatigue INT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, log_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recovery_logs TO authenticated;
GRANT ALL ON public.recovery_logs TO service_role;
ALTER TABLE public.recovery_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own recovery" ON public.recovery_logs FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

-- Seasons (public read)
CREATE TABLE public.seasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  reward_calists INT NOT NULL DEFAULT 100,
  point_goal INT NOT NULL DEFAULT 1000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.seasons TO anon, authenticated;
GRANT ALL ON public.seasons TO service_role;
ALTER TABLE public.seasons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seasons public read" ON public.seasons FOR SELECT USING (true);

CREATE TABLE public.season_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  season_id UUID NOT NULL REFERENCES public.seasons(id) ON DELETE CASCADE,
  points INT NOT NULL DEFAULT 0,
  reward_claimed BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, season_id)
);
GRANT SELECT, INSERT, UPDATE ON public.season_progress TO authenticated;
GRANT ALL ON public.season_progress TO service_role;
ALTER TABLE public.season_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own season progress" ON public.season_progress FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, calists_balance)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email,'@',1)), 50);
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Upgrade plan with Calists (atomic)
CREATE OR REPLACE FUNCTION public.upgrade_plan_with_calists(_plan TEXT, _days INT, _cost INT)
RETURNS public.profiles LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  p public.profiles;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF _plan NOT IN ('pro','elite') THEN RAISE EXCEPTION 'Invalid plan'; END IF;
  UPDATE public.profiles
    SET calists_balance = calists_balance - _cost,
        plan = _plan,
        plan_expires_at = GREATEST(COALESCE(plan_expires_at, now()), now()) + (_days || ' days')::interval,
        updated_at = now()
    WHERE user_id = auth.uid() AND calists_balance >= _cost
    RETURNING * INTO p;
  IF p.user_id IS NULL THEN RAISE EXCEPTION 'Insufficient Calists'; END IF;
  RETURN p;
END;
$$;

-- Award calists on workout finish + season points
CREATE OR REPLACE FUNCTION public.complete_workout(_workout_id UUID)
RETURNS INT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  total_reps INT;
  award INT;
  cur_season_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT COALESCE(SUM(reps),0) INTO total_reps FROM public.workout_sets WHERE workout_id=_workout_id AND user_id=auth.uid();
  award := GREATEST(10, total_reps);
  UPDATE public.workouts SET ended_at=now() WHERE id=_workout_id AND user_id=auth.uid();
  UPDATE public.profiles SET calists_balance = calists_balance + award, updated_at=now() WHERE user_id=auth.uid();
  SELECT id INTO cur_season_id FROM public.seasons WHERE now() BETWEEN starts_at AND ends_at ORDER BY starts_at DESC LIMIT 1;
  IF cur_season_id IS NOT NULL THEN
    INSERT INTO public.season_progress (user_id, season_id, points)
      VALUES (auth.uid(), cur_season_id, total_reps)
      ON CONFLICT (user_id, season_id) DO UPDATE SET points = public.season_progress.points + EXCLUDED.points, updated_at=now();
  END IF;
  RETURN award;
END;
$$;

-- Seed an active season
INSERT INTO public.seasons (name, description, starts_at, ends_at, reward_calists, point_goal)
VALUES ('Summer Bar Season', 'Earn points with every workout — hit the goal to claim Calists.', now() - interval '5 days', now() + interval '60 days', 500, 2000);
