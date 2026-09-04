import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Plus, Trash2, Bell, BellRing, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { programs } from "@/data/training";

export const Route = createFileRoute("/_authenticated/calendar")({
  head: () => ({
    meta: [
      { title: "Training calendar — Elite Calisthenics" },
      {
        name: "description",
        content: "Plan your training sessions on a calendar and get a reminder on your phone on training days.",
      },
      { property: "og:title", content: "Training calendar — Elite Calisthenics" },
      { property: "og:description", content: "Plan sessions and get reminders on training days." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CalendarPage,
});

type PlanRow = {
  id: string;
  plan_date: string;
  plan_time: string | null;
  title: string;
  notes: string | null;
  program_slug: string | null;
  done: boolean;
  notified_at: string | null;
};

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function CalendarPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);

  const today = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(() => ymd(new Date()));
  const [rows, setRows] = useState<PlanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("18:00");
  const [programSlug, setProgramSlug] = useState("");
  const [notes, setNotes] = useState("");
  const [permission, setPermission] = useState<string>("default");

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("workout_plans")
      .select("id, plan_date, plan_time, title, notes, program_slug, done, notified_at")
      .order("plan_date", { ascending: true })
      .order("plan_time", { ascending: true });
    setRows((data as PlanRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  // Show a phone/desktop notification for today's sessions (once per session per day).
  useEffect(() => {
    if (loading) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    const t = ymd(new Date());
    const todays = rows.filter((r) => r.plan_date === t && !r.done);
    if (!todays.length) return;
    const flagKey = `cp_notified_${t}`;
    if (localStorage.getItem(flagKey)) return;
    localStorage.setItem(flagKey, "1");
    const body = todays
      .map((r) => `${r.plan_time ? r.plan_time.slice(0, 5) + " · " : ""}${r.title}`)
      .join("\n");
    try {
      new Notification(L("Today is a training day 💪", "Сегодня тренировка 💪"), {
        body,
        icon: "/favicon-128.png",
        tag: `cp-training-${t}`,
      });
    } catch {
      /* ignore */
    }
    supabase
      .from("workout_plans")
      .update({ notified_at: new Date().toISOString() })
      .in("id", todays.map((r) => r.id))
      .then(() => {});
  }, [loading, rows]);

  const enableNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      toast.error(L("Your browser does not support notifications.", "Твой браузер не поддерживает уведомления."));
      return;
    }
    const p = await Notification.requestPermission();
    setPermission(p);
    if (p === "granted") {
      toast.success(L("Reminders enabled!", "Напоминания включены!"));
      new Notification(L("Reminders are on", "Напоминания включены"), {
        body: L("We'll remind you on training days.", "Напомним в дни тренировок."),
        icon: "/favicon-128.png",
      });
    } else {
      toast.error(L("Notifications are blocked in browser settings.", "Уведомления заблокированы в настройках браузера."));
    }
  };

  const add = async () => {
    if (!title.trim()) {
      toast.error(L("Add a session name.", "Укажи название тренировки."));
      return;
    }
    setSaving(true);
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase.from("workout_plans").insert({
      user_id: auth.user!.id,
      plan_date: selected,
      plan_time: time || null,
      title: title.trim(),
      notes: notes.trim() || null,
      program_slug: programSlug || null,
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setTitle("");
    setNotes("");
    toast.success(L("Session planned!", "Тренировка запланирована!"));
    load();
  };

  const toggleDone = async (r: PlanRow) => {
    await supabase.from("workout_plans").update({ done: !r.done }).eq("id", r.id);
    load();
  };

  const remove = async (id: string) => {
    await supabase.from("workout_plans").delete().eq("id", id);
    load();
  };

  // Month grid (Mon-first)
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leading = (firstDay.getDay() + 6) % 7;
  const cells: (string | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => ymd(new Date(month.getFullYear(), month.getMonth(), i + 1))),
  ];
  const byDate = rows.reduce<Record<string, PlanRow[]>>((acc, r) => {
    (acc[r.plan_date] ??= []).push(r);
    return acc;
  }, {});
  const dayNames = lang === "ru" ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const monthLabel = month.toLocaleDateString(lang === "ru" ? "ru-RU" : "en-US", { month: "long", year: "numeric" });
  const selectedRows = byDate[selected] ?? [];
  const upcoming = rows.filter((r) => r.plan_date >= ymd(new Date()) && !r.done).slice(0, 5);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Planning", "Планирование")}
        title={L("Training calendar", "Календарь тренировок")}
      />
      <div className="mx-auto max-w-5xl space-y-6 px-4 pb-24 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            {permission === "granted" ? <BellRing className="h-4 w-4 text-accent" /> : <Bell className="h-4 w-4 text-muted-foreground" />}
            {permission === "granted"
              ? L("Reminders are on for training days", "Напоминания о тренировках включены")
              : L("Turn on reminders for your phone", "Включи напоминания на телефоне")}
          </div>
          {permission !== "granted" && (
            <button
              onClick={enableNotifications}
              className="rounded-full bg-gradient-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              {L("Enable notifications", "Включить уведомления")}
            </button>
          )}
          <p className="w-full text-[11px] text-muted-foreground">
            {L(
              "Open the site on your phone (add it to the home screen) and allow notifications — on a training day you get a reminder.",
              "Открой сайт на телефоне (добавь на главный экран) и разреши уведомления — в день тренировки придёт напоминание.",
            )}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
                className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
              >
                ←
              </button>
              <div className="flex items-center gap-2 text-sm font-bold capitalize">
                <CalendarDays className="h-4 w-4 text-accent" /> {monthLabel}
              </div>
              <button
                onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
                className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
              >
                →
              </button>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {dayNames.map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {cells.map((d, i) => {
                if (!d) return <div key={`e${i}`} />;
                const count = byDate[d]?.length ?? 0;
                const isToday = d === ymd(new Date());
                const isSel = d === selected;
                return (
                  <button
                    key={d}
                    onClick={() => setSelected(d)}
                    className={`relative aspect-square rounded-xl border text-xs font-semibold transition ${
                      isSel
                        ? "border-primary bg-gradient-primary text-primary-foreground"
                        : isToday
                          ? "border-accent/60 bg-accent/10"
                          : "border-border hover:bg-secondary"
                    }`}
                  >
                    {Number(d.slice(-2))}
                    {count > 0 && (
                      <span
                        className={`absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full px-1 text-[9px] font-bold ${
                          isSel ? "bg-background/30" : "bg-accent text-accent-foreground"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-border bg-card p-4">
              <h2 className="text-sm font-bold">
                {L("Plan a session", "Запланировать тренировку")} · {selected}
              </h2>
              <div className="mt-3 space-y-2">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={L("Session name (e.g. Pull day)", "Название (например, День тяги)")}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-32 rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  />
                  <select
                    value={programSlug}
                    onChange={(e) => setProgramSlug(e.target.value)}
                    className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">{L("No program", "Без программы")}</option>
                    {programs.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {lang === "ru" ? p.nameRu : p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder={L("Notes (optional)", "Заметки (необязательно)")}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                />
                <button
                  onClick={add}
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  {L("Add to calendar", "Добавить в календарь")}
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-4">
              <h2 className="text-sm font-bold">{L("On this day", "На этот день")}</h2>
              {loading ? (
                <Loader2 className="mt-3 h-4 w-4 animate-spin text-muted-foreground" />
              ) : selectedRows.length === 0 ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  {L("Nothing planned yet.", "Пока ничего не запланировано.")}
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {selectedRows.map((r) => (
                    <li key={r.id} className="flex items-start gap-2 rounded-xl border border-border p-3">
                      <button
                        onClick={() => toggleDone(r)}
                        aria-label={L("Mark done", "Отметить выполненной")}
                        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                          r.done ? "border-accent bg-accent text-accent-foreground" : "border-border"
                        }`}
                      >
                        {r.done && <Check className="h-3 w-3" strokeWidth={3} />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-semibold ${r.done ? "line-through opacity-60" : ""}`}>
                          {r.plan_time ? `${r.plan_time.slice(0, 5)} · ` : ""}
                          {r.title}
                        </p>
                        {r.notes && <p className="text-xs text-muted-foreground">{r.notes}</p>}
                      </div>
                      <button
                        onClick={() => remove(r.id)}
                        aria-label={L("Delete", "Удалить")}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-4">
          <h2 className="text-sm font-bold">{L("Upcoming sessions", "Ближайшие тренировки")}</h2>
          {upcoming.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">{L("Nothing upcoming.", "Ничего не запланировано.")}</p>
          ) : (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {upcoming.map((r) => (
                <li key={r.id} className="rounded-xl border border-border px-3 py-2 text-sm">
                  <span className="font-bold text-accent">{r.plan_date}</span>{" "}
                  {r.plan_time ? r.plan_time.slice(0, 5) : ""} · {r.title}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
