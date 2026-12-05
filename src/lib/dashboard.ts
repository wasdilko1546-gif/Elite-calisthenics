import { SKILLS } from "@/lib/athlete";

export type DashboardWorkout = { id: string; name: string | null; started_at: string; ended_at: string | null };
export type DashboardSet = { workout_id: string; exercise_slug: string; reps: number; weight: number | null; created_at: string };
export const HOLD_SLUGS = new Set(["dead-hang", "support-hold", "hollow-body-hold", "l-sit", "front-lever-tuck", "front-lever", "fingertip-hang", "handstand", "planche", "plank"]);
const DAY = 86_400_000;
const dayKey = (date: Date) => date.toISOString().slice(0, 10);
const monday = (date: Date) => {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d;
};

/** The effective plan is resolved by the existing database function, never by browser state. */
export async function withDashboardAccess<T>(getPlan: () => Promise<string | null>, load: () => Promise<T>) {
  const plan = await getPlan();
  if (plan !== "pro" && plan !== "elite") return { access: "locked" as const };
  return { access: "allowed" as const, plan, data: await load() };
}

export function buildDashboard(workouts: DashboardWorkout[], sets: DashboardSet[], stepIds: string[], now: Date) {
  const completed = workouts.filter((w) => w.ended_at !== null && new Date(w.started_at) <= now);
  const byWorkout = new Map(completed.map((w) => [w.id, w]));
  const validSets = sets.filter((s) => byWorkout.has(s.workout_id));
  const activeDays = new Set(completed.map((w) => w.started_at.slice(0, 10)));
  const today = new Date(dayKey(now));
  const weekStart = monday(now);
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const start = new Date(weekStart.getTime() - (7 - i) * 7 * DAY);
    return { key: dayKey(start), workouts: 0, reps: 0 };
  });
  const months = Array.from({ length: 6 }, (_, i) => {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - i), 1));
    return { key: dayKey(start), workouts: 0, reps: 0 };
  });
  for (const w of completed) {
    const week = weeks.find((b) => b.key === dayKey(monday(new Date(w.started_at))));
    const month = months.find((b) => b.key.slice(0, 7) === w.started_at.slice(0, 7));
    if (week) week.workouts++;
    if (month) month.workouts++;
  }
  const records = new Map<string, { slug: string; best: number; weight: number; at: string; hold: boolean }>();
  const totals = new Map<string, { reps: number; holds: number; sets: number }>();
  let totalReps = 0;
  for (const s of validSets) {
    const workout = byWorkout.get(s.workout_id);
    if (!workout) continue;
    const hold = HOLD_SLUGS.has(s.exercise_slug);
    const value = Math.max(0, s.reps);
    const counts = totals.get(s.workout_id) ?? { reps: 0, holds: 0, sets: 0 };
    counts.sets++;
    if (hold) counts.holds++;
    else {
      counts.reps += value;
      totalReps += value;
      const week = weeks.find((b) => b.key === dayKey(monday(new Date(workout.started_at))));
      const month = months.find((b) => b.key.slice(0, 7) === workout.started_at.slice(0, 7));
      if (week) week.reps += value;
      if (month) month.reps += value;
    }
    totals.set(s.workout_id, counts);
    const previous = records.get(s.exercise_slug);
    if (!previous || value > previous.best) records.set(s.exercise_slug, { slug: s.exercise_slug, best: value, weight: Math.max(0, s.weight ?? 0), at: s.created_at, hold });
    else previous.weight = Math.max(previous.weight, s.weight ?? 0);
  }
  let cursor = today.getTime();
  if (!activeDays.has(dayKey(new Date(cursor)))) cursor -= DAY;
  let streak = 0;
  while (activeDays.has(dayKey(new Date(cursor)))) { streak++; cursor -= DAY; }
  const days = Array.from({ length: 28 }, (_, i) => {
    const key = dayKey(new Date(today.getTime() - (27 - i) * DAY));
    return { key, active: activeDays.has(key) };
  });
  const steps = new Set(stepIds);
  const skills = SKILLS.map((skill) => {
    const all = [...skill.levels.b, ...skill.levels.i, ...skill.levels.a];
    return { id: skill.id, done: all.filter((s) => steps.has(s.id)).length, total: all.length, nextStepId: all.find((s) => !steps.has(s.id))?.id ?? null };
  });
  const history = [...completed].sort((a, b) => b.started_at.localeCompare(a.started_at)).slice(0, 20).map((w) => ({
    ...w, ...(totals.get(w.id) ?? { reps: 0, holds: 0, sets: 0 }),
    minutes: w.ended_at ? Math.max(0, Math.round((new Date(w.ended_at).getTime() - new Date(w.started_at).getTime()) / 60_000)) : 0,
  }));
  return {
    weekWorkouts: completed.filter((w) => new Date(w.started_at) >= weekStart).length,
    monthWorkouts: completed.filter((w) => new Date(w.started_at) >= monthStart).length,
    totalReps, streak, days, activeDays28: days.filter((d) => d.active).length,
    weeks, months, history, skills, records: [...records.values()].sort((a, b) => b.at.localeCompare(a.at)),
    maxPullups: records.get("strict-pull-up")?.best ?? null,
    maxPushups: records.get("push-up")?.best ?? records.get("strict-push-up")?.best ?? null,
  };
}