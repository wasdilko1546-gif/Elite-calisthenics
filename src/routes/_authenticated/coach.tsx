import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Send, Lock, Dumbbell, User as UserIcon, Plus, ArrowDown, ClipboardList, Zap } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { askCoach } from "@/lib/coach.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/coach")({
  head: () => ({
    meta: [
      { title: "Мой AI-тренер — Elite Calisthenics" },
      { name: "description", content: "Персональный AI-тренер: тренировки по твоим результатам, восстановлению и оборудованию." },
      { property: "og:title", content: "Мой AI-тренер — Elite Calisthenics" },
      { property: "og:description", content: "Персональные тренировки и ответы на вопросы по калистенике." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CoachPage,
});

type Msg = { role: "user" | "assistant"; content: string };
type Card = {
  user_level: string; max_pullups: string; max_pushups: string; max_dips: string; max_squats: string;
  other_exercises: string; user_goal: string; training_days_per_week: string; equipment: string;
};
const EMPTY: Card = { user_level: "", max_pullups: "", max_pushups: "", max_dips: "", max_squats: "", other_exercises: "", user_goal: "", training_days_per_week: "", equipment: "" };
const MAX_INPUT = 8000;
const NEXT_WORKOUT = "Составь мою следующую тренировку на сегодня с учётом моей карточки, прошлых тренировок, пропусков и восстановления. Объясни, почему нагрузка именно такая.";
const QUICK = [
  "Как улучшить технику подтягиваний?",
  "Я пропустил неделю — как вернуться?",
  "Составь план на неделю",
];

const looksLikeProgram = (t: string) => /(подход|повтор|×|x\d|неделя|день 1|тренировк)/i.test(t);

function CoachPage() {
  const ask = useServerFn(askCoach);
  const navigate = useNavigate();
  const [plan, setPlan] = useState("starter");
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const [card, setCard] = useState<Card>(EMPTY);
  const [cardOpen, setCardOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    const uid = u.user?.id ?? null;
    setUserId(uid);
    const { data: p } = await supabase.rpc("current_effective_plan" as any);
    setPlan((p as unknown as string) ?? "starter");
    if (!uid) return;
    const { data: prof } = await supabase.from("profiles").select("*").eq("user_id", uid).maybeSingle();
    if (prof) {
      const s = (x: unknown) => (x == null ? "" : String(x));
      const pr: any = prof;
      const next: Card = {
        user_level: s(pr.user_level ?? pr.level), max_pullups: s(pr.max_pullups), max_pushups: s(pr.max_pushups),
        max_dips: s(pr.max_dips), max_squats: s(pr.max_squats), other_exercises: s(pr.other_exercises),
        user_goal: s(pr.user_goal ?? pr.goal), training_days_per_week: s(pr.training_days_per_week), equipment: s(pr.equipment),
      };
      setCard(next);
      if (!next.user_level && !next.max_pullups && !next.equipment) setCardOpen(true);
    }
    const { data: chat } = await supabase.from("ai_chats" as any).select("id").order("updated_at", { ascending: false }).limit(1).maybeSingle();
    const id = (chat as any)?.id ?? null;
    setChatId(id);
    if (id) {
      const { data } = await supabase.from("ai_messages" as any).select("role,content,created_at")
        .eq("chat_id", id).order("created_at", { ascending: true }).limit(200);
      setMessages(((data ?? []) as any[]).map((m) => ({ role: m.role, content: m.content })));
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const isPro = plan === "pro" || plan === "elite";

  const saveCard = async () => {
    if (!userId) return;
    setSaving(true);
    const num = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.min(999, Number.parseInt(v, 10) || 0)));
    const { error } = await supabase.from("profiles").update({
      user_level: card.user_level || null,
      max_pullups: num(card.max_pullups), max_pushups: num(card.max_pushups), max_dips: num(card.max_dips),
      max_squats: num(card.max_squats),
      training_days_per_week: card.training_days_per_week ? Math.min(7, Math.max(1, Number(card.training_days_per_week))) : null,
      other_exercises: card.other_exercises.trim().slice(0, 500) || null,
      user_goal: card.user_goal.trim().slice(0, 200) || null,
      equipment: card.equipment.trim().slice(0, 300) || null,
    } as any).eq("user_id", userId);
    setSaving(false);
    if (error) return toast.error("Не удалось сохранить карточку");
    toast.success("Карточка атлета сохранена — тренер учтёт её");
    setCardOpen(false);
  };

  const run = async (next: Msg[]) => {
    setMessages(next);
    setLoading(true);
    setTruncated(false);
    try {
      const res = await ask({ data: { messages: next, chatId } });
      setMessages([...next, { role: "assistant", content: res.reply }]);
      setTruncated(Boolean(res.truncated));
      if (res.chatId) setChatId(res.chatId);
    } catch (e: any) {
      toast.error(String(e?.message ?? "") || "Ошибка");
      setMessages(next.slice(0, -1));
    } finally {
      setLoading(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  const sendText = (text: string) => {
    const t = text.trim().slice(0, MAX_INPUT);
    if (!t || loading) return;
    setInput("");
    void run([...messages, { role: "user", content: t }]);
  };

  const makeIntoProgram = async (text: string) => {
    if (!userId) return;
    const first = text.split("\n").find((l) => l.trim()) ?? "Программа от AI-тренера";
    const { error } = await supabase.from("profiles")
      .update({ active_program_text: text, active_program_name: first.replace(/[#*]/g, "").trim().slice(0, 80) } as any)
      .eq("user_id", userId);
    if (error) return toast.error("Не удалось сохранить программу");
    toast.success("Программа сохранена");
    navigate({ to: "/app" });
  };

  const F = (k: keyof Card, label: string, type = "text", ph = "") => (
    <label className="block text-xs">
      <span className="text-muted-foreground">{label}</span>
      <input
        type={type} inputMode={type === "number" ? "numeric" : undefined} min={0} placeholder={ph}
        value={card[k]} onChange={(e) => setCard({ ...card, [k]: e.target.value })}
        className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
      />
    </label>
  );

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Тренер"
        title="Мой AI-тренер"
        subtitle="Тренировки по твоим результатам, пропускам, восстановлению и оборудованию."
      />
      <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        {!isPro ? (
          <div className="rounded-3xl border border-accent/40 bg-card p-10 text-center">
            <Lock className="mx-auto h-8 w-8 text-accent" />
            <h2 className="mt-3 text-xl font-bold">AI-тренер доступен в Pro / Elite</h2>
            <p className="mt-2 text-sm text-muted-foreground">Активируй Pro или пробный период, чтобы открыть персонального тренера.</p>
            <Link to="/app" className="mt-6 inline-flex rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground">
              Перейти к тарифам
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <section className="rounded-3xl border border-border bg-card p-4">
              <button onClick={() => setCardOpen((v) => !v)} className="flex w-full items-center justify-between gap-2 text-left">
                <span className="flex items-center gap-2 text-sm font-bold">
                  <ClipboardList className="h-4 w-4 text-accent" /> Карточка атлета
                </span>
                <span className="text-xs text-muted-foreground">{cardOpen ? "Свернуть" : "Изменить"}</span>
              </button>
              {!cardOpen && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {[card.user_level && `Уровень: ${card.user_level}`, card.max_pullups && `подтягивания ${card.max_pullups}`,
                    card.max_pushups && `отжимания ${card.max_pushups}`, card.training_days_per_week && `${card.training_days_per_week} дн/нед`,
                    card.user_goal && `цель: ${card.user_goal}`].filter(Boolean).join(" · ") || "Заполни карточку, чтобы тренер точнее подбирал нагрузку."}
                </p>
              )}
              {cardOpen && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="text-muted-foreground">Уровень</span>
                    <select value={card.user_level} onChange={(e) => setCard({ ...card, user_level: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm">
                      <option value="">Не выбран</option>
                      <option value="Начинающий">Начинающий</option>
                      <option value="Средний">Средний</option>
                      <option value="Продвинутый">Продвинутый</option>
                    </select>
                  </label>
                  {F("training_days_per_week", "Тренировок в неделю (1–7)", "number")}
                  {F("max_pullups", "Макс. подтягиваний", "number")}
                  {F("max_pushups", "Макс. отжиманий", "number")}
                  {F("max_dips", "Макс. отжиманий на брусьях", "number")}
                  {F("max_squats", "Макс. приседаний", "number")}
                  {F("user_goal", "Цель", "text", "Например: выход силой")}
                  {F("equipment", "Оборудование", "text", "Турник, брусья, резинки")}
                  <div className="sm:col-span-2">{F("other_exercises", "Другие упражнения", "text", "Планка 60 с, пистолетики 3")}</div>
                  <button onClick={saveCard} disabled={saving}
                    className="rounded-full bg-gradient-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50 sm:col-span-2">
                    {saving ? "Сохраняю…" : "Сохранить карточку"}
                  </button>
                </div>
              )}
            </section>

            <button onClick={() => sendText(NEXT_WORKOUT)} disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-primary px-5 py-3.5 text-sm font-bold text-primary-foreground disabled:opacity-50">
              <Zap className="h-4 w-4" /> Предложи следующую тренировку
            </button>

            <div className="flex flex-col rounded-3xl border border-border bg-card" style={{ height: "65vh" }}>
              <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                {messages.length === 0 && (
                  <div className="grid h-full place-items-center text-center">
                    <div>
                      <Dumbbell className="mx-auto h-8 w-8 text-accent" />
                      <p className="mt-3 text-sm text-muted-foreground">Задай вопрос или выбери подсказку:</p>
                      <div className="mt-3 flex flex-wrap justify-center gap-2">
                        {QUICK.map((q) => (
                          <button key={q} onClick={() => sendText(q)}
                            className="rounded-full border border-border bg-background px-3 py-1.5 text-xs hover:border-primary">{q}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {messages.map((m, i) => (
                  <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${m.role === "user" ? "bg-foreground text-background" : "bg-gradient-primary text-primary-foreground"}`}>
                      {m.role === "user" ? <UserIcon className="h-4 w-4" /> : <Dumbbell className="h-4 w-4" />}
                    </div>
                    <div className={`max-w-[85%] break-words rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "whitespace-pre-wrap bg-secondary" : "border border-border bg-background"}`}>
                      {m.role === "user" ? m.content : (
                        <div className="md-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown></div>
                      )}
                      {m.role === "assistant" && looksLikeProgram(m.content) && (
                        <button onClick={() => makeIntoProgram(m.content)}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">
                          <Plus className="h-3 w-3" /> Сделать моей программой
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {truncated && !loading && (
                  <div className="flex justify-center">
                    <button onClick={() => sendText("Продолжи ровно с того места, где остановился.")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-bold">
                      <ArrowDown className="h-3 w-3" /> Продолжить ответ
                    </button>
                  </div>
                )}
                {loading && (
                  <div className="flex gap-3">
                    <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-primary text-primary-foreground"><Dumbbell className="h-4 w-4" /></div>
                    <div className="animate-pulse rounded-2xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground">Тренер думает…</div>
                  </div>
                )}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); sendText(input); }} className="flex items-end gap-2 border-t border-border p-3 sm:p-4">
                <textarea
                  ref={inputRef} autoFocus value={input} rows={1} disabled={loading}
                  onChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT))}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendText(input); } }}
                  placeholder="Спроси тренера…"
                  className="max-h-40 min-h-[42px] flex-1 resize-y rounded-2xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-50"
                />
                <button type="submit" disabled={loading || !input.trim()} aria-label="Отправить"
                  className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-gradient-primary text-primary-foreground disabled:opacity-50">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
