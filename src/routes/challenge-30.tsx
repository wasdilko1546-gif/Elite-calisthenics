import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Moon, RotateCcw, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  c30t, MOVES, TOTAL_DAYS, summarize, weekOf, emptyState, loadLocal, saveLocal, clearLocal,
  type C30State, type DayEntry, type DayStatus,
} from "@/lib/challenge30";

export const Route = createFileRoute("/challenge-30")({
  head: () => ({
    meta: [
      { title: "Elite 30-Day Challenge — Elite Calisthenics" },
      { name: "description", content: "Free 30-day bodyweight challenge with a daily tracker, recovery days and weekly reflections." },
      { property: "og:title", content: "Elite 30-Day Challenge — Elite Calisthenics" },
      { property: "og:description", content: "A free, beginner-friendly 30-day calisthenics challenge with a daily tracker." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Challenge30Page,
});

type Load = "loading" | "ready" | "error";

function Challenge30Page() {
  const { fullLang: lang } = useI18n();
  const t = useCallback((k: string, v?: Record<string, string | number>) => c30t(lang, k, v), [lang]);
  const [userId, setUserId] = useState<string | null>(null);
  const [state, setState] = useState<C30State>(emptyState());
  const [load, setLoad] = useState<Load>("loading");
  const [selected, setSelected] = useState<number | null>(null);

  const fetchAll = useCallback(async () => {
    setLoad("loading");
    const { data: u } = await supabase.auth.getUser();
    const uid = u.user?.id ?? null;
    setUserId(uid);
    if (!uid) { setState(loadLocal()); setLoad("ready"); return; }
    const [e, r] = await Promise.all([
      supabase.from("challenge30_entries").select("day,status,activities,energy,notes"),
      supabase.from("challenge30_reflections").select("week,content"),
    ]);
    if (e.error || r.error) { setLoad("error"); return; }
    const entries: Record<number, DayEntry> = {};
    (e.data ?? []).forEach((x) => { entries[x.day] = { ...x, status: x.status as DayStatus }; });
    const reflections: Record<number, string> = {};
    (r.data ?? []).forEach((x) => { reflections[x.week] = x.content; });
    setState({ entries, reflections });
    setLoad("ready");
  }, []);

  useEffect(() => { void fetchAll(); }, [fetchAll]);

  const sum = useMemo(() => summarize(state), [state]);

  const persist = (next: C30State) => { setState(next); if (!userId) saveLocal(next); };

  const saveDay = async (entry: DayEntry) => {
    if (userId) {
      const { error } = await supabase.from("challenge30_entries").upsert(
        { user_id: userId, ...entry, updated_at: new Date().toISOString() }, { onConflict: "user_id,day" });
      if (error) { toast.error(t("saveError")); return false; }
    }
    persist({ ...state, entries: { ...state.entries, [entry.day]: entry } });
    toast.success(t("saved"));
    return true;
  };

  const clearDay = async (day: number) => {
    if (userId) {
      const { error } = await supabase.from("challenge30_entries").delete().eq("user_id", userId).eq("day", day);
      if (error) { toast.error(t("saveError")); return; }
    }
    const entries = { ...state.entries }; delete entries[day];
    persist({ ...state, entries });
    setSelected(null);
  };

  const saveReflection = async (week: number, content: string) => {
    if (userId) {
      const { error } = await supabase.from("challenge30_reflections").upsert(
        { user_id: userId, week, content: content.slice(0, 2000), updated_at: new Date().toISOString() }, { onConflict: "user_id,week" });
      if (error) { toast.error(t("saveError")); return; }
    }
    persist({ ...state, reflections: { ...state.reflections, [week]: content } });
    toast.success(t("saved"));
  };

  const resetAll = async () => {
    if (userId) {
      const [a, b] = await Promise.all([
        supabase.from("challenge30_entries").delete().eq("user_id", userId),
        supabase.from("challenge30_reflections").delete().eq("user_id", userId),
      ]);
      if (a.error || b.error) { toast.error(t("saveError")); return; }
    } else clearLocal();
    setState(emptyState()); setSelected(null);
    toast.success(t("resetDone"));
  };

  return (
    <SiteLayout>
      <section className="mx-auto max-w-5xl px-4 pb-10 pt-10 sm:px-6 sm:pt-16 lg:px-8 animate-fade-in">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{t("eyebrow")}</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">{t("title")}</h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">{t("subtitle")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#tracker" className="rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground">{t("start")}</a>
          <Link to="/challenge-30-pdf" className="rounded-full border border-border px-6 py-3 text-sm font-bold hover:border-accent">{t("pdfLink")}</Link>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold">{t("howTitle")}</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>{t("how1")}</li><li>{t("how2")}</li><li>{t("how3")}</li>
            </ol>
          </div>
          <div className="rounded-3xl border border-accent/40 bg-card p-5">
            <h2 className="flex items-center gap-2 text-lg font-bold"><ShieldCheck className="h-5 w-5 text-accent" />{t("safetyTitle")}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              <li>{t("safety1")}</li><li>{t("safety2")}</li><li>{t("safety3")}</li><li>{t("safety4")}</li>
            </ul>
          </div>
        </div>

        <h2 className="mt-10 text-2xl font-black">{t("movesTitle")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MOVES.map((m) => (
            <div key={m} className="rounded-2xl border border-border bg-card p-4">
              <h3 className="font-bold">{t(`m_${m}`)}</h3>
              <p className="mt-2 text-sm"><span className="font-semibold text-accent">{t("easier")}:</span> {t(`m_${m}_e`)}</p>
              <p className="mt-1 text-sm text-muted-foreground"><span className="font-semibold text-foreground">{t("tip")}:</span> {t(`m_${m}_t`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="tracker" className="mx-auto max-w-5xl scroll-mt-20 px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-black">{t("trackerTitle")}</h2>
        {load === "loading" && (
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("loading")}</p>
        )}
        {load === "error" && (
          <div role="alert" className="mt-4 rounded-2xl border border-destructive/50 bg-card p-4 text-sm">
            {t("loadError")} <button onClick={() => void fetchAll()} className="ml-2 font-bold underline">{t("retry")}</button>
          </div>
        )}
        {load === "ready" && (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              {userId ? t("accountNote") : <>{t("guestNote")} <Link to="/auth" className="font-semibold text-accent underline">{t("signIn")}</Link></>}
            </p>
            <div className="mt-5 rounded-3xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xl font-black">{t("progress", { n: sum.logged })}</p>
                <p className="text-sm text-muted-foreground">{sum.percent}%</p>
              </div>
              <Progress value={sum.percent} className="mt-3 h-3" aria-label={t("progress", { n: sum.logged })} />
              <div className="mt-3 flex gap-6 text-sm">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-accent" />{t("trainingDays")}: <b>{sum.done}</b></span>
                <span className="flex items-center gap-1.5"><Moon className="h-4 w-4 text-primary" />{t("recoveryDays")}: <b>{sum.recovery}</b></span>
              </div>
            </div>

            {sum.logged === 0 && <p className="mt-4 text-sm text-muted-foreground">{t("emptyState")}</p>}

            <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-10" role="list">
              {Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1).map((d) => {
                const e = state.entries[d];
                const cls = e?.status === "done" ? "bg-gradient-primary text-primary-foreground border-transparent"
                  : e?.status === "recovery" ? "bg-secondary text-foreground border-primary" : "bg-card border-border";
                return (
                  <button key={d} role="listitem" onClick={() => setSelected(d)}
                    aria-label={`${t("day", { n: d })}${e ? ` — ${t(e.status === "done" ? "done" : "recovery")}` : ""}`}
                    aria-pressed={selected === d}
                    className={`aspect-square rounded-xl border text-sm font-bold transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${cls} ${selected === d ? "ring-2 ring-accent" : ""}`}>
                    {d}
                  </button>
                );
              })}
            </div>

            {selected && (
              <DayEditor key={selected} day={selected} entry={state.entries[selected]} t={t}
                onSave={saveDay} onClear={() => void clearDay(selected)} />
            )}

            <h3 className="mt-10 text-xl font-black">{t("reflectTitle")}</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {[1, 2, 3, 4, 5].map((w) => (
                <Reflection key={`${w}-${state.reflections[w] ?? ""}`} week={w} value={state.reflections[w] ?? ""} t={t} onSave={saveReflection}
                  hasDays={Object.keys(state.entries).some((d) => weekOf(Number(d)) === w)} />
              ))}
            </div>

            <div className="mt-10">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button className="inline-flex items-center gap-2 rounded-full border border-destructive/60 px-5 py-2.5 text-sm font-bold text-destructive">
                    <RotateCcw className="h-4 w-4" />{t("reset")}
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t("resetTitle")}</AlertDialogTitle>
                    <AlertDialogDescription>{t("resetBody")}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                    <AlertDialogAction onClick={() => void resetAll()}>{t("confirmReset")}</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </>
        )}
      </section>
    </SiteLayout>
  );
}

function DayEditor({ day, entry, t, onSave, onClear }: {
  day: number; entry?: DayEntry; t: (k: string, v?: Record<string, string | number>) => string;
  onSave: (e: DayEntry) => Promise<boolean>; onClear: () => void;
}) {
  const [status, setStatus] = useState<DayStatus | null>(entry?.status ?? null);
  const [activities, setActivities] = useState(entry?.activities ?? "");
  const [energy, setEnergy] = useState<number | null>(entry?.energy ?? null);
  const [notes, setNotes] = useState(entry?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async () => {
    if (!status) { setErr(t("pickStatus")); return; }
    setErr(""); setBusy(true);
    await onSave({ day, status, activities: activities.slice(0, 1000), energy, notes: notes.slice(0, 2000) });
    setBusy(false);
  };

  return (
    <div className="mt-5 rounded-3xl border border-border bg-card p-5 animate-fade-in">
      <h3 className="text-lg font-black">{t("day", { n: day })}</h3>
      <p className="mt-3 text-sm font-semibold">{t("status")}</p>
      <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup">
        {(["done", "recovery"] as const).map((s) => (
          <button key={s} role="radio" aria-checked={status === s} onClick={() => setStatus(s)}
            className={`rounded-2xl border px-4 py-3 text-sm font-bold ${status === s ? "border-accent bg-secondary" : "border-border"}`}>
            {t(s)}
          </button>
        ))}
      </div>
      <label className="mt-4 block text-sm font-semibold">{t("activities")}
        <textarea value={activities} onChange={(e) => setActivities(e.target.value)} rows={2} placeholder={t("activitiesPh")}
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary" />
      </label>
      <p className="mt-4 text-sm font-semibold">{t("energy")}</p>
      <div className="mt-2 flex gap-2" role="radiogroup" aria-label={t("energy")}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={energy === n} onClick={() => setEnergy(energy === n ? null : n)}
            className={`h-10 w-10 rounded-full border text-sm font-bold ${energy === n ? "border-accent bg-gradient-primary text-primary-foreground" : "border-border"}`}>{n}</button>
        ))}
      </div>
      <label className="mt-4 block text-sm font-semibold">{t("notes")}
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder={t("notesPh")}
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary" />
      </label>
      {err && <p role="alert" className="mt-3 text-sm text-destructive">{err}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => void submit()} disabled={busy}
          className="rounded-full bg-gradient-primary px-6 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("save")}</button>
        {entry && <button onClick={onClear} className="rounded-full border border-border px-5 py-2.5 text-sm font-bold">{t("clearDay")}</button>}
      </div>
    </div>
  );
}

function Reflection({ week, value, t, onSave, hasDays }: {
  week: number; value: string; hasDays: boolean; t: (k: string, v?: Record<string, string | number>) => string;
  onSave: (w: number, c: string) => Promise<void>;
}) {
  const [text, setText] = useState(value);
  return (
    <div className={`rounded-2xl border border-border bg-card p-4 ${hasDays || value ? "" : "opacity-70"}`}>
      <label className="block text-sm font-bold">{t("week", { n: week })}
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={t("reflectPh")}
          className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary" />
      </label>
      <button onClick={() => void onSave(week, text)} disabled={text === value}
        className="mt-2 rounded-full border border-border px-4 py-1.5 text-xs font-bold disabled:opacity-40">{t("saveReflection")}</button>
    </div>
  );
}
