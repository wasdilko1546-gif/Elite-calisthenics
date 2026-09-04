import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, UserPlus, Check, X, Users, Loader2 } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { titleFor, titleName, fmtNum } from "@/lib/titles";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/athletes")({
  head: () => ({
    meta: [
      { title: "Athletes — Elite Calisthenics" },
      { name: "description", content: "Browse athlete profiles, see their strength titles and send friend requests." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AthletesPage,
});

type Row = {
  user_id: string;
  display_name: string | null;
  calists_balance: number;
  plan: string;
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  max_pullups: number | null;
  max_dips: number | null;
  max_pushups: number | null;
};

type Friendship = {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: string;
};

function AthletesPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [me, setMe] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [links, setLinks] = useState<Friendship[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    setMe(u.user?.id ?? null);
    const [{ data: profiles }, { data: fr }] = await Promise.all([
      supabase
        .from("profiles")
        .select("user_id,display_name,calists_balance,plan,age,height_cm,weight_kg,max_pullups,max_dips,max_pushups")
        .order("calists_balance", { ascending: false })
        .limit(200),
      supabase.from("friendships").select("id,requester_id,addressee_id,status"),
    ]);
    setRows((profiles ?? []) as Row[]);
    setLinks((fr ?? []) as Friendship[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const linkWith = (id: string) =>
    links.find(
      (l) =>
        (l.requester_id === me && l.addressee_id === id) || (l.addressee_id === me && l.requester_id === id),
    );

  const request = async (id: string) => {
    if (!me) return;
    setBusy(id);
    const { error } = await supabase.from("friendships").insert({ requester_id: me, addressee_id: id, status: "pending" });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(L("Friend request sent", "Заявка отправлена"));
    load();
  };

  const respond = async (fid: string, status: "accepted" | "declined") => {
    setBusy(fid);
    const { error } = await supabase.from("friendships").update({ status }).eq("id", fid);
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(status === "accepted" ? L("Friend added", "Друг добавлен") : L("Request declined", "Заявка отклонена"));
    load();
  };

  const incoming = links.filter((l) => l.addressee_id === me && l.status === "pending");
  const friends = links.filter((l) => l.status === "accepted");
  const filtered = rows.filter(
    (r) => r.user_id !== me && (r.display_name ?? "").toLowerCase().includes(q.trim().toLowerCase()),
  );
  const nameOf = (id: string) => rows.find((r) => r.user_id === id)?.display_name ?? L("Athlete", "Атлет");

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Community", "Сообщество")}
        title={L("Athletes", "Атлеты")}
        subtitle={L(
          "Open any profile to see body stats and strength titles, then send a friend request.",
          "Открой любой профиль — увидишь параметры и силовые титулы, и сможешь отправить заявку в друзья.",
        )}
      />
      <div className="mx-auto max-w-4xl space-y-6 px-4 pb-24 sm:px-6 lg:px-8">
        {incoming.length > 0 && (
          <div className="rounded-3xl border border-accent/40 bg-card p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-accent">
              {L("Friend requests", "Заявки в друзья")} · {incoming.length}
            </h2>
            <div className="mt-3 space-y-2">
              {incoming.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border p-3">
                  <span className="truncate text-sm font-semibold">{nameOf(l.requester_id)}</span>
                  <div className="flex shrink-0 gap-2">
                    <button
                      disabled={busy === l.id}
                      onClick={() => respond(l.id, "accepted")}
                      className="inline-flex items-center gap-1 rounded-full bg-gradient-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" /> {L("Accept", "Принять")}
                    </button>
                    <button
                      disabled={busy === l.id}
                      onClick={() => respond(l.id, "declined")}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" /> {L("Decline", "Отклонить")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={L("Search athletes by name", "Поиск атлетов по имени")}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <p className="text-xs text-muted-foreground">
          <Users className="mr-1 inline h-3.5 w-3.5" />
          {L("Friends", "Друзей")}: <strong className="text-foreground">{friends.length}</strong>
        </p>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((r) => {
              const link = linkWith(r.user_id);
              return (
                <div key={r.user_id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to="/athletes/$id"
                        params={{ id: r.user_id }}
                        className="block truncate font-bold hover:text-accent"
                      >
                        {r.display_name || L("Athlete", "Атлет")}
                      </Link>
                      <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${titleFor(r.calists_balance).className}`}>
                        {titleName(titleFor(r.calists_balance), lang)}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {fmtNum(r.calists_balance)}
                    </span>
                  </div>
                  <p className="mt-3 text-[11px] text-muted-foreground">
                    {L("Pull-ups", "Подтягивания")} {r.max_pullups ?? "—"} · {L("Dips", "Брусья")} {r.max_dips ?? "—"} ·{" "}
                    {L("Push-ups", "Отжимания")} {r.max_pushups ?? "—"}
                  </p>
                  <div className="mt-3">
                    {!link ? (
                      <button
                        disabled={busy === r.user_id}
                        onClick={() => request(r.user_id)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border-strong px-4 py-2 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
                      >
                        <UserPlus className="h-3.5 w-3.5" /> {L("Add friend", "В друзья")}
                      </button>
                    ) : link.status === "accepted" ? (
                      <div className="rounded-full border border-accent/40 py-2 text-center text-xs font-semibold text-accent">
                        {L("Friends", "Вы друзья")}
                      </div>
                    ) : link.status === "pending" && link.addressee_id === me ? (
                      <button
                        onClick={() => respond(link.id, "accepted")}
                        className="w-full rounded-full bg-gradient-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                      >
                        {L("Accept request", "Принять заявку")}
                      </button>
                    ) : (
                      <div className="rounded-full border border-border py-2 text-center text-xs text-muted-foreground">
                        {link.status === "pending" ? L("Request sent", "Заявка отправлена") : L("Declined", "Отклонено")}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-sm text-muted-foreground">{L("No athletes found.", "Атлеты не найдены.")}</p>
            )}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
