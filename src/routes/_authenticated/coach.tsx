import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Send, Lock, Bot, User as UserIcon, Plus } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { askCoach } from "@/lib/coach.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/coach")({
  head: () => ({
    meta: [
      { title: "AI Coach — Calisthenics Pro" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CoachPage,
});

type Msg = { role: "user" | "assistant"; content: string };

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
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.rpc("current_effective_plan" as any);
      setPlan((data as unknown as string) ?? "starter");
      const { data: u } = await supabase.auth.getUser();
      if (u.user) {
        const { data: hist } = await supabase
          .from("ai_messages" as any)
          .select("role,content,created_at")
          .eq("user_id", u.user.id)
          .order("created_at", { ascending: true })
          .limit(40);
        if (hist && hist.length) setMessages(hist as any);
      }
    })();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const isPro = plan === "pro" || plan === "elite";

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await ask({ data: { messages: next } });
      setMessages([...next, { role: "assistant", content: res.reply }]);
    } catch (e: any) {
      toast.error(e?.message ?? "Error");
      setMessages(messages);
    } finally {
      setLoading(false);
    }
  };

  const makeIntoProgram = async (text: string) => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const firstLine = text.split("\n").find((l) => l.trim().length > 0) ?? L("AI Coach program", "Программа от AI-тренера");
    const name = firstLine.slice(0, 80);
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
      <div className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
        {!isPro ? (
          <div className="rounded-3xl border border-accent/40 bg-card p-10 text-center">
            <Lock className="mx-auto h-8 w-8 text-accent" />
            <h2 className="mt-3 text-xl font-bold">{L("AI Coach is a Pro / Elite feature", "AI-тренер доступен в Pro / Elite")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {L("Activate Pro (or start your 7-day free trial) to unlock adaptive chat coaching.", "Активируй Pro (или бесплатные 7 дней) чтобы открыть AI-тренера.")}
            </p>
            <Link to="/app" className="mt-6 inline-flex rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-bold text-primary-foreground">
              {L("Go to plan", "Перейти к тарифам")}
            </Link>
          </div>
        ) : (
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
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${m.role === "user" ? "bg-foreground text-background" : "bg-[var(--gradient-primary)] text-primary-foreground"}`}>
                    {m.role === "user" ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "bg-secondary" : "border border-border bg-background"}`}>
                    {m.content}
                    {m.role === "assistant" && looksLikeProgram(m.content) && (
                      <button
                        onClick={() => makeIntoProgram(m.content)}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--gradient-primary)] px-3 py-1.5 text-xs font-bold text-primary-foreground"
                      >
                        <Plus className="h-3 w-3" /> {L("Make it my program", "Сделать программой")}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="grid h-8 w-8 place-items-center rounded-full bg-[var(--gradient-primary)] text-primary-foreground"><Bot className="h-4 w-4" /></div>
                  <div className="rounded-2xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground">…</div>
                </div>
              )}
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); send(); }}
              className="flex gap-2 border-t border-border p-4"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={L("Ask the coach…", "Спроси тренера…")}
                disabled={loading}
                className="flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="grid h-10 w-10 place-items-center rounded-full bg-[var(--gradient-primary)] text-primary-foreground disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
