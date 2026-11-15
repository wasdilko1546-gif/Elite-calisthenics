CREATE TABLE public.challenge30_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  day integer NOT NULL CHECK (day BETWEEN 1 AND 30),
  status text NOT NULL CHECK (status IN ('done','recovery')),
  activities text NOT NULL DEFAULT '',
  energy integer CHECK (energy BETWEEN 1 AND 5),
  notes text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, day)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.challenge30_entries TO authenticated;
GRANT ALL ON public.challenge30_entries TO service_role;
ALTER TABLE public.challenge30_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own challenge entries" ON public.challenge30_entries FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.challenge30_reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  week integer NOT NULL CHECK (week BETWEEN 1 AND 5),
  content text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, week)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.challenge30_reflections TO authenticated;
GRANT ALL ON public.challenge30_reflections TO service_role;
ALTER TABLE public.challenge30_reflections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own challenge reflections" ON public.challenge30_reflections FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);