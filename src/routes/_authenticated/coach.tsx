import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Sparkles, Send, Lock, Bot, User as UserIcon, Plus, ArrowDown, MessageSquare, Trash2 } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { askCoach } from "@/lib/coach.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/coach")({
  head: () => ({
    meta: [
      { title: "AI Coach — Elite Calisthenics" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CoachPage,
});

type Msg = { role: "user" | "assistant"; content: string };
type Chat = { id: string; title: string; updated_at: string };

const MAX_INPUT = 8000;

// Detects assistant messages that read like a program (a plan we can save)
const looksLikeProgram = (text: string) => {
  const t = text.toLowerCase();
  return /(week|неделя|mon|пн|day 1|день 1|подход|set|reps|повт|подтягив|отжим|тренир|program|программа|план)/.test(t);
};

function CoachPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const ask = useServerFn(askCoach);
  const navigate = useNavigate();
  const [plan, setPlan] = useState<string>("starter");
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const loadChats = useCallback(async () => {
    const { data } = await supabase
      .from("ai_chats" as any)
      .select("id,title,updated_at")
      .order("updated_at", { ascending: false })
      .limit(50);
    return ((data ?? []) as any[]) as Chat[];
  }, []);

  const openChat = useCallback(async (id: string | null) => {
    setChatId(id);
    setTruncated(false);
    if (!id) { setMessages([]); return; }
    const { data } = await supabase
      .from("ai_messages" as any)
      .select("role,content,created_at")
      .eq("chat_id", id)
      .order("created_at", { ascending: true })
      .limit(200);
    setMessages(((data ?? []) as any[]).map((m) => ({ role: m.role, content: m.content })) as Msg[]);
  }, []);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.rpc("current_effective_plan" as any);
      setPlan((data as unknown as string) ?? "starter");
      const list = await loadChats();
      setChats(list);
      if (list[0]) await openChat(list[0].id);
    })();
  }, [loadChats, openChat]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const deleteChat = async (id: string) => {
    const { error } = await supabase.from("ai_chats" as any).delete().eq("id", id);
    if (error) return toast.error(error.message);
    const list = await loadChats();
    setChats(list);
    if (chatId === id) await openChat(list[0]?.id ?? null);
  };


  const isPro = plan === "pro" || plan === "elite";

  const run = async (next: Msg[]) => {
    setMessages(next);
    setLoading(true);
    setTruncated(false);
    try {
      const res = await ask({ data: { messages: next, chatId } });
      setMessages([...next, { role: "assistant", content: res.reply }]);
      setTruncated(Boolean(res.truncated));
      if (res.chatId && res.chatId !== chatId) setChatId(res.chatId);
      setChats(await loadChats());
    } catch (e: any) {
      const raw = String(e?.message ?? "");
      toast.error(
        /Rate limit/i.test(raw)
          ? L("Too many requests — try again in a minute.", "Слишком много запросов — попробуй через минуту.")
          : /credits/i.test(raw)
            ? L("AI credits exhausted.", "Кредиты ИИ закончились.")
            : raw || L("Error", "Ошибка"),
      );
      setMessages(next.slice(0, next.length - 1));
    } finally {
      setLoading(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  const send = () => {
    const text = input.trim().slice(0, MAX_INPUT);
    if (!text || loading) return;
    setInput("");
    void run([...messages, { role: "user", content: text }]);
  };

  const continueAnswer = () => {
    if (loading) return;
    void run([...messages, { role: "user", content: L("Continue exactly where you stopped.", "Продолжи ровно с того места, где остановился.") }]);
  };

  const makeIntoProgram = async (text: string) => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const firstLine = text.split("\n").find((l) => l.trim().length > 0) ?? L("AI Coach program", "Программа от AI-тренера");
    const name = firstLine.replace(/[#*]/g, "").trim().slice(0, 80);
    const { error } = await supabase
      .from("profiles")
      .update({ active_program_text: text, active_program_name: name } as any)
      .eq("user_id", u.user.id);
    if (error) return toast.error(error.message);
    toast.success(L("Program saved — visible in your training tab.", "Программа сохранена — видна во вкладке тренировки."));
    navigate({ to: "/app" });
  };

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Coaching", "Тренер")}
        title={L("AI Coach", "AI-тренер")}
        subtitle={L("Ask anything about calisthenics: progressions, technique, programming.", "Спроси что угодно про калистенику: прогрессии, техника, планы.")}
      />
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        {!isPro ? (
          <div className="rounded-3xl border border-accent/40 bg-card p-10 text-center">
            <Lock className="mx-auto h-8 w-8 text-accent" />
            <h2 className="mt-3 text-xl font-bold">{L("AI Coach is a Pro / Elite feature", "AI-тренер доступен в Pro / Elite")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {L("Activate Pro (or start your 7-day free trial) to unlock adaptive chat coaching.", "Активируй Pro (или бесплатные 7 дней) чтобы открыть AI-тренера.")}
            </p>
            <Link to="/app" className="mt-6 inline-flex rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground">
              {L("Go to plan", "Перейти к тарифам")}
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
            {/* Chat list */}
            <aside className="rounded-3xl border border-border bg-card p-3">
              <button
                onClick={() => void openChat(null)}
                className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-gradient-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                <Plus className="h-3.5 w-3.5" /> {L("New chat", "Новый чат")}
              </button>
              <div className="max-h-[26vh] space-y-1 overflow-y-auto lg:max-h-[58vh]">
                {chats.length === 0 && (
                  <p className="px-2 py-3 text-xs text-muted-foreground">
                    {L("No conversations yet.", "Пока нет диалогов.")}
                  </p>
                )}
                {chats.map((c) => (
                  <div
                    key={c.id}
                    className={`flex items-center gap-1 rounded-xl px-2 py-2 text-xs ${
                      c.id === chatId ? "bg-secondary" : "hover:bg-secondary/60"
                    }`}
                  >
                    <button
                      onClick={() => void openChat(c.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-accent" />
                      <span className="truncate font-medium">{c.title}</span>
                    </button>
                    <button
                      onClick={() => void deleteChat(c.id)}
                      aria-label={L("Delete chat", "Удалить чат")}
                      className="shrink-0 rounded-md p-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </aside>

            <div className="flex flex-col rounded-3xl border border-border bg-card" style={{ height: "70vh" }}>
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {messages.length === 0 && (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <Sparkles className="mx-auto h-8 w-8 text-accent" />
                    <p className="mt-3 text-sm text-muted-foreground">
                      {L("Ask e.g. \"Build me a 4-week plan to reach 10 pull-ups\".", "Например: «Сделай план на 4 недели до 10 подтягиваний».")}
                    </p>
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${m.role === "user" ? "bg-foreground text-background" : "bg-gradient-primary text-primary-foreground"}`}>
                    {m.role === "user" ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className={`max-w-[85%] break-words rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "whitespace-pre-wrap bg-secondary" : "border border-border bg-background"}`}>
                    {m.role === "user" ? (
                      m.content
                    ) : (
                      <div className="md-body">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                      </div>
                    )}
                    {m.role === "assistant" && looksLikeProgram(m.content) && (
                      <button
                        onClick={() => makeIntoProgram(m.content)}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
                      >
                        <Plus className="h-3 w-3" /> {L("Make it my program", "Сделать программой")}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {truncated && !loading && (
                <div className="flex justify-center">
                  <button
                    onClick={continueAnswer}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-bold"
                  >
                    <ArrowDown className="h-3 w-3" /> {L("Continue the answer", "Продолжить ответ")}
                  </button>
                </div>
              )}
              {loading && (
                <div className="flex gap-3">
                  <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-primary text-primary-foreground"><Bot className="h-4 w-4" /></div>
                  <div className="animate-pulse rounded-2xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground">
                    {L("Thinking…", "Думаю…")}
                  </div>
                </div>
              )}
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); send(); }}
              className="flex items-end gap-2 border-t border-border p-4"
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
                }}
                rows={1}
                placeholder={L("Ask the coach…  (Shift+Enter — new line)", "Спроси тренера…  (Shift+Enter — новая строка)")}
                disabled={loading}
                className="max-h-40 min-h-[42px] flex-1 resize-y rounded-2xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-primary text-primary-foreground disabled:opacity-40"
              >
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
