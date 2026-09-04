import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { UserPlus, Loader2, Ruler, Weight, Cake } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import {
  titleFor,
  titleName,
  fmtNum,
  strengthFromProfile,
  strengthTitleName,
  strengthRequirement,
  type StrengthProgress,
} from "@/lib/titles";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/athletes/$id")({
  head: () => ({
    meta: [
      { title: "Athlete profile — Elite Calisthenics" },
      { name: "description", content: "Athlete body stats, strength titles and friend requests." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AthleteProfilePage,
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
  level: string | null;
  goal: string | null;
};

function AthleteProfilePage() {
  const { id } = useParams({ from: "/_authenticated/athletes/$id" });
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [me, setMe] = useState<string | null>(null);
  const [row, setRow] = useState<Row | null>(null);
  const [status, setStatus] = useState<{ id: string; status: string; incoming: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    const uid = u.user?.id ?? null;
    setMe(uid);
    const [{ data: p }, { data: fr }] = await Promise.all([
      supabase
        .from("profiles")
        .select("user_id,display_name,calists_balance,plan,age,height_cm,weight_kg,max_pullups,max_dips,max_pushups,level,goal")
        .eq("user_id", id)
        .maybeSingle(),
      supabase.from("friendships").select("id,requester_id,addressee_id,status"),
    ]);
    setRow((p ?? null) as Row | null);
    const link = (fr ?? []).find(
      (l: any) =>
        (l.requester_id === uid && l.addressee_id === id) || (l.addressee_id === uid && l.requester_id === id),
    ) as any;
    setStatus(link ? { id: link.id, status: link.status, incoming: link.addressee_id === uid } : null);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id]);

  const request = async () => {
    if (!me) return;
    setBusy(true);
    const { error } = await supabase.from("friendships").insert({ requester_id: me, addressee_id: id, status: "pending" });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(L("Friend request sent", "Заявка отправлена"));
    load();
  };

  const accept = async () => {
    if (!status) return;
    setBusy(true);
    const { error } = await supabase.from("friendships").update({ status: "accepted" }).eq("id", status.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(L("Friend added", "Друг добавлен"));
    load();
  };

  if (loading) {
    return (
      <SiteLayout>
        <div className="flex justify-center py-32">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      </SiteLayout>
    );
  }

  if (!row) {
    return (
      <SiteLayout>
        <PageHeader eyebrow={L("Community", "Сообщество")} title={L("Profile not found", "Профиль не найден")} />
        <div className="pb-32" />
      </SiteLayout>
    );
  }

  const strength: StrengthProgress[] = strengthFromProfile(row);
  const isMe = me === row.user_id;

  return (
    <SiteLayout>
      <PageHeader eyebrow={L("Athlete", "Атлет")} title={row.display_name || L("Athlete", "Атлет")} />
      <div className="mx-auto max-w-3xl space-y-6 px-4 pb-24 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${titleFor(row.calists_balance).className}`}>
              {titleName(titleFor(row.calists_balance), lang)}
            </span>
            <span className="text-xs text-muted-foreground">
              {fmtNum(row.calists_balance)} Calists · <span className="uppercase">{row.plan}</span>
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { icon: Cake, label: L("Age", "Возраст"), value: row.age ?? "—" },
              { icon: Ruler, label: L("Height, cm", "Рост, см"), value: row.height_cm ?? "—" },
              { icon: Weight, label: L("Weight, kg", "Вес, кг"), value: row.weight_kg ?? "—" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-border bg-card/50 p-3 text-center">
                <s.icon className="mx-auto h-4 w-4 text-accent" />
                <div className="mt-1.5 text-lg font-bold">{s.value}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {[
              { label: L("Pull-ups", "Подтягивания"), value: row.max_pullups ?? "—" },
              { label: L("Dips", "Брусья"), value: row.max_dips ?? "—" },
              { label: L("Push-ups", "Отжимания"), value: row.max_pushups ?? "—" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-border bg-card/50 p-3 text-center">
                <div className="text-lg font-bold">{s.value}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>

          {!isMe && (
            <div className="mt-5">
              {!status ? (
                <button
                  disabled={busy}
                  onClick={request}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
                >
                  <UserPlus className="h-4 w-4" /> {L("Send friend request", "Подать заявку в друзья")}
                </button>
              ) : status.status === "accepted" ? (
                <div className="rounded-full border border-accent/40 py-3 text-center text-sm font-semibold text-accent">
                  {L("You are friends", "Вы друзья")}
                </div>
              ) : status.status === "pending" && status.incoming ? (
                <button
                  disabled={busy}
                  onClick={accept}
                  className="w-full rounded-full bg-gradient-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
                >
                  {L("Accept friend request", "Принять заявку")}
                </button>
              ) : (
                <div className="rounded-full border border-border py-3 text-center text-sm text-muted-foreground">
                  {status.status === "pending" ? L("Request sent", "Заявка отправлена") : L("Request declined", "Заявка отклонена")}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold">{L("Strength titles", "Силовые титулы")}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {strength.map((s) => (
              <div
                key={s.title.id}
                className={`rounded-2xl border p-3 ${s.earned ? "border-accent/40 bg-card" : "border-border bg-card/40"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${s.earned ? s.title.className : "border-border text-muted-foreground/60"}`}>
                    {strengthTitleName(s.title, lang)}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {s.best} / {s.title.target} {lang === "ru" ? s.title.unitRu : s.title.unitEn}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">{strengthRequirement(s.title, lang)}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full ${s.earned ? "bg-gradient-accent" : "bg-gradient-primary"}`}
                    style={{ width: `${Math.min(100, (s.best / s.title.target) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
