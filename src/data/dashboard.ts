// Generated mock dashboard data — deterministic, no backend yet.

export interface WeeklyVolumeRow {
  week: string;
  pullUps: number;
  dips: number;
  totalReps: number;
}

export const weeklyVolume: WeeklyVolumeRow[] = [
  { week: "W1", pullUps: 64, dips: 80, totalReps: 412 },
  { week: "W2", pullUps: 72, dips: 88, totalReps: 460 },
  { week: "W3", pullUps: 68, dips: 96, totalReps: 478 },
  { week: "W4", pullUps: 82, dips: 104, totalReps: 540 },
  { week: "W5", pullUps: 90, dips: 110, totalReps: 588 },
  { week: "W6", pullUps: 96, dips: 118, totalReps: 622 },
  { week: "W7", pullUps: 104, dips: 124, totalReps: 670 },
  { week: "W8", pullUps: 118, dips: 132, totalReps: 724 },
];

export interface PersonalRecord {
  exercise: string;
  value: string;
  delta: string;
  date: string;
}

export const personalRecords: PersonalRecord[] = [
  { exercise: "Max Pull-ups", value: "14 reps", delta: "+2", date: "3 days ago" },
  { exercise: "Max Dips", value: "22 reps", delta: "+3", date: "1 week ago" },
  { exercise: "Front Lever Hold", value: "8 s (tuck)", delta: "+2s", date: "2 weeks ago" },
  { exercise: "Weighted Pull-up", value: "+22 kg × 5", delta: "+2 kg", date: "5 days ago" },
];

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  kind: "workout" | "pr" | "achievement";
}

export const recentActivity: ActivityItem[] = [
  { id: "a1", title: "Pull Session — Heavy", detail: "5 × 6 weighted, 4 × 8 strict, 3 × 12 chins", time: "Today · 7:42 AM", kind: "workout" },
  { id: "a2", title: "PR: Weighted Pull-up", detail: "Hit +22 kg × 5 — up from +20 kg.", time: "Yesterday", kind: "pr" },
  { id: "a3", title: "Achievement Unlocked", detail: "30-day training streak.", time: "2 days ago", kind: "achievement" },
  { id: "a4", title: "Push Session — Volume", detail: "8 × 10 dips, 4 × 15 push-ups, L-sit ladders", time: "3 days ago", kind: "workout" },
  { id: "a5", title: "Skill Session — Front Lever", detail: "Tuck holds 5 × 10s, raises 4 × 6", time: "5 days ago", kind: "workout" },
];

// 7-day heatmap (last week, intensity 0-4)
export const heatmap: { day: string; level: number }[] = [
  { day: "Mon", level: 3 },
  { day: "Tue", level: 0 },
  { day: "Wed", level: 4 },
  { day: "Thu", level: 1 },
  { day: "Fri", level: 3 },
  { day: "Sat", level: 4 },
  { day: "Sun", level: 2 },
];

export const dashboardStats = {
  weeklyPullUps: 118,
  monthlyWorkouts: 18,
  totalVolume: "12.4k reps",
  currentStreak: 30,
};
