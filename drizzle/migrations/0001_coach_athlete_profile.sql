ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS max_squats integer,
  ADD COLUMN IF NOT EXISTS other_exercises text,
  ADD COLUMN IF NOT EXISTS training_days_per_week integer,
  ADD COLUMN IF NOT EXISTS equipment text;