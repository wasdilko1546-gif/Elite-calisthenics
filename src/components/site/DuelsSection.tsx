import { useEffect, useState } from "react";
import { Swords, Check, X, Flag, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { toast } from "sonner";
import { exercises } from "@/data/training";
import { fmtNum } from "@/lib/titles";

type Duel = {
  id: string;
  challenger_id: string;
  opponent_id: string;
  exercise_slug: string;
  target_reps: number;
  days: number;
  stake_calists: number;
  status: string;
  accepted_at: string | null;
  ends_at: string | null;
  winner_id: string | null;
  created_at: string;
};

type Person = { user_id: string; display_name: string | null };

const DUEL_EXERCISES = exercises.slice(0, 24);

export function DuelsSection() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [me, setMe] = useState<string | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [duels, setDuels] = useState<Duel[]>([]);
  const [scores, setScores] = useState<Record<string, { c: number; o: number }>>({});
  const [open, setOpen] = useState(false);
  const [opponent, setOpponent] = useState("");
  const [slug, setSlug] = useState(DUEL_EXERCISES[0]?.slug ?? "strict-pull-up");
  const [target, setTarget] = useState(100);
  const [days, setDays] = useState(7);
  const [stake, setStake] = useState(100);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    setMe(u.user.id);
    const { data: profs } = await supabase
      .from("profiles")
      .select("user_id, display_name")
      .neq("user_id", u.user.id)
      .limit(200);
    setPeople((profs ?? []) as Person[]);
    const { data: d } = await supabase
      .from("duels" as any)
      .select("*")
      .order("created_at", { ascending: false });
    const list = (d ?? []) as unknown as Duel[];
    setDuels(list);
    const next: Record<string, { c: number; o: number }> = {};
    await Promise.all(
      list
        .filter((x) => x.status === "accepted" || x.status === "finished")
        .map(async (x) => {
          const { data: sc } = await supabase.rpc("duel_scores" as any, { _duel_id: x.id });
          const row = ((sc ?? []) as any[])[0];
          if (row) next[x.id] = { c: row.challenger_score ?? 0, o: row.opponent_score ?? 0 };
        }),
    );
    setScores(next);
  };

  useEffect(() => {
    load();
  }, []);

  const nameOf = (id: string) =>
    id === me
      ? L("You", "Ты")
      : people.find((p) => p.user_id === id)?.display_name ?? L("Athlete", "Атлет");

  const create = async () => {
    if (!me) return;
    if (!opponent) return toast.error(L("Pick an opponent", "Выбери соперника"));
    setBusy(true);
    const { error } = await supabase.from("duels" as any).insert({
      challenger_id: me,
      opponent_id: opponent,
      exercise_slug: slug,
      target_reps: Math.max(1, Math.min(10000, target)),
      days: Math.max(1, Math.min(90, days)),
      stake_calists: Math.max(0, Math.min(10000, stake)),
    } as any);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(L("Challenge sent!", "Вызов отправлен!"));
    setOpen(false);
    setOpponent("");
    load();
  };

  const respond = async (d: Duel, accept: boolean) => {
    const patch = accept
      ? {
          status: "accepted",
          accepted_at: new Date().toISOString(),
          ends_at: new Date(Date.now() + d.days * 864e5).toISOString(),
        }
      : { status: "declined" };
    const { error } = await supabase.from("duels" as any).update(patch as any).eq("id", d.id);
    if (error) return toast.error(error.message);
    toast.success(accept ? L("Duel started!", "Дуэль началась!") : L("Declined", "Отклонено"));
    load();
  };

  const finish = async (d: Duel) => {
    const { error } = await supabase.rpc("finish_duel" as any, { _duel_id: d.id });
    if (error) return toast.error(error.message);
    toast.success(L("Duel closed — winner rewarded.", "Дуэль закрыта — победитель награждён."));
    load();
  };

  const exName = (s: string) => exercises.find((e) => e.slug === s)?.name ?? s;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Swords className="h-5 w-5 text-accent" /> {L("Duels", "Дуэли")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {L(
              "Challenge a real athlete head-to-head. Winner takes the Calists stake.",
              "Брось реальный вызов другому атлету. Победитель забирает ставку в Calists.",
            )}
          </p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-4 py-2 text-xs font-bold text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> {L("New duel", "Новая дуэль")}
        </button>
      </div>

      {open && (
        <div className="mt-4 space-y-3 rounded-2xl border border-border bg-card p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {L("Opponent", "Соперник")}
              <select
                value={opponent}
                onChange={(e) => setOpponent(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-foreground"
              >
                <option value="">—</option>
                {people.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.display_name ?? L("Athlete", "Атлет")}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {L("Exercise", "Упражнение")}
              <select
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-foreground"
              >
                {DUEL_EXERCISES.map((e) => (
                  <option key={e.slug} value={e.slug}>
                    {e.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: L("Target reps", "Цель, повт."), value: target, set: setTarget, max: 10000 },
              { label: L("Days", "Дней"), value: days, set: setDays, max: 90 },
              { label: L("Stake (Calists)", "Ставка (Calists)"), value: stake, set: setStake, max: 10000 },
            ].map((f) => (
              <label key={f.label} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {f.label}
                <input
                  type="number"
                  min={1}
                  max={f.max}
                  value={f.value}
                  onChange={(e) => f.set(Math.max(0, Math.min(f.max, Number(e.target.value) || 0)))}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm font-normal tracking-normal text-foreground"
                />
              </label>
            ))}
          </div>
          <button
            onClick={create}
            disabled={busy}
            className="w-full rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            {busy ? L("Sending…", "Отправка…") : L("Send challenge", "Отправить вызов")}
          </button>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {duels.length === 0 && (
          <p className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
            {L("No duels yet — challenge someone!", "Дуэлей пока нет — брось вызов!")}
          </p>
        )}
        {duels.map((d) => {
          const mine = d.challenger_id === me;
          const sc = scores[d.id];
          const myScore = mine ? sc?.c ?? 0 : sc?.o ?? 0;
          const theirScore = mine ? sc?.o ?? 0 : sc?.c ?? 0;
          const expired = d.ends_at ? new Date(d.ends_at) < new Date() : false;
          const canFinish =
            d.status === "accepted" && (expired || myScore >= d.target_reps || theirScore >= d.target_reps);
          return (
            <div key={d.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold">
                    {nameOf(d.challenger_id)} <span className="text-muted-foreground">vs</span> {nameOf(d.opponent_id)}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {exName(d.exercise_slug)} · {fmtNum(d.target_reps)} {L("reps", "повт.")} · {d.days}{" "}
                    {L("days", "дн.")} · {L("stake", "ставка")}{" "}
                    <span className="font-bold text-accent">{fmtNum(d.stake_calists)} Calists</span>
                  </p>
                </div>
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {d.status === "pending"
                    ? L("pending", "ожидание")
                    : d.status === "accepted"
                      ? L("live", "идёт")
                      : d.status === "declined"
                        ? L("declined", "отклонено")
                        : L("finished", "завершено")}
                </span>
              </div>

              {(d.status === "accepted" || d.status === "finished") && (
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  {[
                    { label: L("You", "Ты"), v: myScore },
                    { label: L("Opponent", "Соперник"), v: theirScore },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{row.label}</span>
                        <span>
                          {fmtNum(row.v)} / {fmtNum(d.target_reps)}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-gradient-primary"
                          style={{ width: `${Math.min(100, (row.v / d.target_reps) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {d.status === "finished" && (
                <p className="mt-3 text-sm font-bold text-accent">
                  {d.winner_id
                    ? `${L("Winner", "Победитель")}: ${nameOf(d.winner_id)}`
                    : L("Draw — no reward", "Ничья — без награды")}
                </p>
              )}

              {d.status === "pending" && !mine && (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => respond(d, true)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-primary px-4 py-2.5 text-sm font-bold text-primary-foreground"
                  >
                    <Check className="h-4 w-4" /> {L("Accept", "Принять")}
                  </button>
                  <button
                    onClick={() => respond(d, false)}
                    className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold hover:bg-secondary"
                  >
                    <X className="h-4 w-4" /> {L("Decline", "Отклонить")}
                  </button>
                </div>
              )}
              {d.status === "pending" && mine && (
                <p className="mt-3 text-xs text-muted-foreground">
                  {L("Waiting for the opponent to accept.", "Ждём, пока соперник примет вызов.")}
                </p>
              )}

              {canFinish && (
                <button
                  onClick={() => finish(d)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm font-bold text-accent"
                >
                  <Flag className="h-4 w-4" /> {L("Close duel & pay out", "Закрыть дуэль и выдать награду")}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {L(
          "Duel progress counts sets logged in the training tab after the duel was accepted.",
          "В дуэли учитываются подходы, записанные во вкладке тренировки после принятия вызова.",
        )}
      </p>
    </section>
  );
}
