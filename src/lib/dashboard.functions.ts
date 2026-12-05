import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildDashboard, withDashboardAccess, type DashboardWorkout, type DashboardSet } from "./dashboard";

export const getAthleteDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const sb = context.supabase;
    const uid = context.userId;
    return withDashboardAccess(async () => {
      const result = await sb.rpc("current_effective_plan");
      if (result.error) throw new Error("Не удалось проверить подписку. Попробуй ещё раз.");
      return result.data;
    }, async () => {
      const [profile, total, xp, skills, recovery, next, badges, daily] = await Promise.all([
        sb.from("profiles").select("display_name,user_goal,goal,active_program_name,training_days_per_week,plan_expires_at").eq("user_id", uid).maybeSingle(),
        sb.from("workouts").select("id", { count: "exact", head: true }).eq("user_id", uid).not("ended_at", "is", null),
        sb.rpc("get_my_athlete_xp"),
        sb.from("skill_progress").select("step_id").eq("user_id", uid).order("step_id").limit(100),
        sb.from("recovery_logs").select("log_date,sleep_hours,muscle_fatigue,wellbeing,nutrition_score").eq("user_id", uid).order("log_date", { ascending: false }).limit(1).maybeSingle(),
        sb.from("workout_plans").select("id,title,plan_date,plan_time").eq("user_id", uid).eq("done", false).gte("plan_date", new Date().toISOString().slice(0, 10)).order("plan_date").order("plan_time").limit(1).maybeSingle(),
        sb.from("user_achievements").select("id", { count: "exact", head: true }).eq("user_id", uid),
        sb.from("daily_challenge_completions").select("id", { count: "exact", head: true }).eq("user_id", uid),
      ]);
      if ([profile, total, xp, skills, recovery, next, badges, daily].some((r) => r.error)) throw new Error("Не удалось загрузить обзор. Попробуй ещё раз.");
      const workouts: DashboardWorkout[] = [];
      const sets: DashboardSet[] = [];
      // Page all history rather than silently truncating long-standing athletes at 1,000 rows.
      for (let offset = 0; ; offset += 500) {
        const result = await sb.from("workouts").select("id,name,started_at,ended_at").eq("user_id", uid).not("ended_at", "is", null).order("id").range(offset, offset + 499);
        if (result.error) throw new Error("Не удалось загрузить историю тренировок.");
        workouts.push(...(result.data ?? []));
        if ((result.data?.length ?? 0) < 500) break;
        if (offset >= 99_500) throw new Error("История слишком велика для одного обзора.");
      }
      for (let offset = 0; ; offset += 500) {
        const result = await sb.from("workout_sets").select("workout_id,exercise_slug,reps,weight,created_at,workouts!inner(ended_at)").eq("user_id", uid).not("workouts.ended_at", "is", null).order("id").range(offset, offset + 499);
        if (result.error) throw new Error("Не удалось загрузить подходы.");
        sets.push(...(result.data ?? []).map(({ workouts: _workout, ...s }) => s));
        if ((result.data?.length ?? 0) < 500) break;
        if (offset >= 99_500) throw new Error("История слишком велика для одного обзора.");
      }
      const now = new Date();
      return {
        profile: profile.data, totalWorkouts: total.count ?? 0, xp: xp.data?.[0]?.total_xp ?? 0,
        badges: badges.count ?? 0, dailyCompleted: daily.count ?? 0,
        recovery: recovery.data, nextWorkout: next.data, updatedAt: now.toISOString(),
        ...buildDashboard(workouts, sets, (skills.data ?? []).map((s) => s.step_id), now),
      };
    });
  });