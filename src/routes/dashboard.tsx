import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Activity,
  Award,
  Calendar,
  Dumbbell,
  Flame,
  TrendingUp,
  Trophy,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import {
  dashboardStats,
  heatmap,
  personalRecords,
  recentActivity,
  weeklyVolume,
} from "@/data/dashboard";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Calisthenics Pro" },
      { name: "description", content: "Your training stats, personal records and recent activity at a glance." },
      { property: "og:title", content: "Dashboard — Calisthenics Pro" },
      { property: "og:description", content: "Track volume, streaks and PRs across every bar session." },
      { property: "og:url", content: "/dashboard" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/dashboard" }],
  }),
  component: DashboardPage,
});

const statCards = [
  { label: "Weekly Pull-ups", value: dashboardStats.weeklyPullUps, icon: Dumbbell, accent: "text-accent" },
  { label: "Monthly Workouts", value: dashboardStats.monthlyWorkouts, icon: Calendar, accent: "text-primary" },
  { label: "Total Volume", value: dashboardStats.totalVolume, icon: TrendingUp, accent: "text-accent" },
  { label: "Current Streak", value: `${dashboardStats.currentStreak} days`, icon: Flame, accent: "text-primary" },
];

function HeatmapCell({ level }: { level: number }) {
  const opacity = 0.15 + level * 0.21;
  return (
    <div
      className="h-7 w-7 rounded-md border border-border"
      style={{
        background:
          level === 0
            ? "transparent"
            : `color-mix(in oklab, var(--accent) ${Math.round(opacity * 100)}%, transparent)`,
      }}
    />
  );
}

function DashboardPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Dashboard"
        title="Welcome back, Athlete."
        subtitle="Eight weeks deep into Intermediate · Front Lever. You're trending up — keep the pressure on."
      />

      <section className="pb-24">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          {/* Stat cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="relative overflow-hidden rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </p>
                  <s.icon className={`h-4 w-4 ${s.accent}`} />
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight">
                  <span className="text-gradient-primary">{s.value}</span>
                </p>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Volume area chart */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="rounded-2xl border border-border bg-card p-6 lg:col-span-2"
            >
              <div className="flex items-baseline justify-between">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Weekly Volume
                  </h2>
                  <p className="mt-1 text-lg font-bold">
                    Total reps · last 8 weeks
                  </p>
                </div>
                <span className="text-xs font-semibold text-accent">+76% vs start</span>
              </div>
              <div className="mt-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyVolume} margin={{ left: -20, right: 8, top: 8 }}>
                    <defs>
                      <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="oklch(0.68 0.21 250)" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="oklch(0.68 0.21 250)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
                    <XAxis dataKey="week" stroke="oklch(1 0 0 / 0.4)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="oklch(1 0 0 / 0.4)" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "oklch(0.19 0.02 253)",
                        border: "1px solid oklch(1 0 0 / 0.16)",
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                      labelStyle={{ color: "oklch(0.98 0.005 250)" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="totalReps"
                      stroke="oklch(0.78 0.22 245)"
                      strokeWidth={2}
                      fill="url(#volGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Heatmap */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                This Week
              </h2>
              <p className="mt-1 text-lg font-bold">Training intensity</p>
              <div className="mt-6 flex items-center justify-between">
                {heatmap.map((d) => (
                  <div key={d.day} className="flex flex-col items-center gap-2">
                    <HeatmapCell level={d.level} />
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {d.day}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-2 text-[10px] uppercase tracking-wider text-muted-foreground">
                Less
                {[0, 1, 2, 3, 4].map((l) => (
                  <HeatmapCell key={l} level={l} />
                ))}
                More
              </div>
            </motion.div>
          </div>

          {/* Pulls vs dips + PRs */}
          <div className="grid gap-6 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="rounded-2xl border border-border bg-card p-6 lg:col-span-2"
            >
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Pull-ups vs Dips
                </h2>
                <span className="text-xs text-muted-foreground">Last 8 weeks</span>
              </div>
              <div className="mt-6 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyVolume} margin={{ left: -20, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
                    <XAxis dataKey="week" stroke="oklch(1 0 0 / 0.4)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="oklch(1 0 0 / 0.4)" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "oklch(0.19 0.02 253)",
                        border: "1px solid oklch(1 0 0 / 0.16)",
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="pullUps" fill="oklch(0.68 0.21 250)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="dips" fill="oklch(0.88 0.25 145)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex items-center gap-5 text-xs text-muted-foreground">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: "oklch(0.68 0.21 250)" }} />
                  Pull-ups
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: "oklch(0.88 0.25 145)" }} />
                  Dips
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-accent" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Personal Records
                </h2>
              </div>
              <ul className="mt-5 space-y-4">
                {personalRecords.map((pr) => (
                  <li key={pr.exercise} className="border-t border-border pt-4 first:border-none first:pt-0">
                    <div className="flex items-baseline justify-between">
                      <p className="text-sm font-medium">{pr.exercise}</p>
                      <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">
                        {pr.delta}
                      </span>
                    </div>
                    <p className="mt-1 text-lg font-bold tracking-tight">
                      <span className="text-gradient-primary">{pr.value}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{pr.date}</p>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Recent activity */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Recent Activity
              </h2>
              <button className="text-xs font-semibold text-primary hover:text-primary-glow">
                View all →
              </button>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {recentActivity.map((a) => {
                const Icon =
                  a.kind === "pr" ? Award : a.kind === "achievement" ? Trophy : Activity;
                return (
                  <li key={a.id} className="flex items-start gap-4 py-4">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border-strong bg-surface text-accent">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="truncate text-sm font-semibold">{a.title}</p>
                        <span className="shrink-0 text-[11px] text-muted-foreground">{a.time}</span>
                      </div>
                      <p className="mt-0.5 text-sm text-muted-foreground">{a.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </div>
      </section>
    </SiteLayout>
  );
}
