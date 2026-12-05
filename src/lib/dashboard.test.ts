import { describe, expect, it, vi } from "vitest";
import { buildDashboard, withDashboardAccess } from "./dashboard";

describe("Pro dashboard access", () => {
  it("does not load dashboard data for the free effective plan", async () => {
    const load = vi.fn(async () => ({ workouts: 15 }));
    expect(await withDashboardAccess(async () => "starter", load)).toEqual({ access: "locked" });
    expect(load).not.toHaveBeenCalled();
  });
  it("does not load data when the expired subscription resolves to starter", async () => {
    const load = vi.fn(async () => ({ workouts: 15 }));
    expect((await withDashboardAccess(async () => "starter", load)).access).toBe("locked");
    expect(load).not.toHaveBeenCalled();
  });
  it("allows an active Pro subscription", async () => {
    expect(await withDashboardAccess(async () => "pro", async () => ({ workouts: 2 }))).toEqual({ access: "allowed", plan: "pro", data: { workouts: 2 } });
  });
  it("preserves Elite access to included Pro features", async () => {
    expect((await withDashboardAccess(async () => "elite", async () => ({}))).access).toBe("allowed");
  });
});

describe("real training statistics", () => {
  const now = new Date("2026-12-05T12:00:00Z");
  const workout = (id: string, day: string, ended = true) => ({ id, name: null, started_at: `${day}T08:00:00Z`, ended_at: ended ? `${day}T09:00:00Z` : null });
  const set = (id: string, slug: string, reps: number) => ({ workout_id: id, exercise_slug: slug, reps, weight: null, created_at: "2026-12-04T08:01:00Z" });
  it("uses only finished sessions and does not mix holds into repetition volume", () => {
    const d = buildDashboard([workout("a", "2026-12-04"), workout("b", "2026-12-05", false)], [set("a", "strict-pull-up", 10), set("a", "l-sit", 30), set("b", "strict-pull-up", 50)], [], now);
    expect(d.maxPullups).toBe(10);
    expect(d.totalReps).toBe(10);
    expect(d.weekWorkouts).toBe(1);
    expect(d.history[0].holds).toBe(1);
    expect(d.records.find((r) => r.slug === "l-sit")?.best).toBe(30);
  });
  it("counts unique training days and preserves yesterday's streak without requiring daily training", () => {
    const d = buildDashboard([workout("a", "2026-12-03"), workout("b", "2026-12-04"), workout("c", "2026-12-04")], [], [], now);
    expect(d.streak).toBe(2);
    expect(d.activeDays28).toBe(2);
    expect(d.weekWorkouts).toBe(3);
  });
  it("uses UTC Monday buckets across a year boundary", () => {
    const d = buildDashboard([workout("a", "2026-12-31"), workout("b", "2027-01-01")], [set("a", "strict-pull-up", 8), set("b", "strict-pull-up", 12)], [], new Date("2027-01-02T12:00:00Z"));
    expect(d.weeks.at(-1)).toEqual({ key: "2026-12-28", workouts: 2, reps: 20 });
    expect(d.months.at(-1)?.workouts).toBe(1);
  });
  it("counts known skill steps once, excluding unknown ids", () => {
    const d = buildDashboard([], [], ["muscle-up-b1", "muscle-up-b1", "muscle-up-fake"], now);
    expect(d.skills.find((s) => s.id === "muscle-up")?.done).toBe(1);
  });
});