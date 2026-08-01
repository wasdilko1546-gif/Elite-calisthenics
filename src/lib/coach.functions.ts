import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const MAX_CHARS = 8000; // per message sent to the model
const MAX_TURNS = 14; // how many recent turns we forward

const MessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string().min(1),
});
const Input = z.object({
  messages: z.array(MessageSchema).min(1),
  chatId: z.string().uuid().nullable().optional(),
});

const SYSTEM_EN = `You are an elite calisthenics coach for pull-up bars and parallel bars.
- Give concrete, safe, progressive advice (sets, reps, tempo, rest, progressions).
- Prefer bodyweight exercises. Warn about injury risks.
- Use short markdown: headings, bullet lists, bold key numbers.
- Keep answers under ~450 words. If the user asks for a full multi-week program, structure it week by week and still stay compact.
- Reply in the same language as the user (English or Russian).`;

const clamp = (s: string) => (s.length > MAX_CHARS ? `${s.slice(0, MAX_CHARS)}…` : s);

export const askCoach = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => Input.parse(raw))
  .handler(async ({ data, context }) => {
    // Plan gate — server-authoritative
    const { data: planRow } = await context.supabase.rpc("current_effective_plan" as any);
    const plan = (planRow as unknown as string) ?? "starter";
    if (plan !== "pro" && plan !== "elite") {
      throw new Error("AI Coach requires Pro or Elite plan");
    }

    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    // Keep the payload small & valid: only recent turns, each clamped.
    const recent = data.messages
      .filter((m) => m.role !== "system")
      .slice(-MAX_TURNS)
      .map((m) => ({ role: m.role, content: clamp(m.content) }));

    const body = {
      model: "openai/gpt-5.6-sol",
      reasoning_effort: "none",
      max_completion_tokens: 1600,
      messages: [{ role: "system", content: SYSTEM_EN }, ...recent],
    };

    const call = async () =>
      fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
        body: JSON.stringify(body),
      });

    let res = await call();
    if (res.status >= 500 || res.status === 408) {
      await new Promise((r) => setTimeout(r, 800));
      res = await call();
    }

    if (res.status === 429) throw new Error("Rate limit reached. Try again in a minute.");
    if (res.status === 402) throw new Error("AI credits exhausted. Please contact support.");
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI error ${res.status}: ${text.slice(0, 300)}`);
    }

    const json = (await res.json()) as any;
    const choice = json?.choices?.[0];
    let reply: string = choice?.message?.content ?? "";
    if (Array.isArray(reply)) {
      reply = (reply as any[]).map((p) => p?.text ?? "").join("");
    }
    reply = String(reply || "").trim();

    const truncated = choice?.finish_reason === "length";
    if (!reply) {
      throw new Error("The coach could not produce an answer. Please rephrase or shorten your question.");
    }

    // Persist to the conversation (best-effort)
    let chatId = data.chatId ?? null;
    try {
      const last = recent[recent.length - 1];
      if (!chatId) {
        const title = (last?.content ?? "New chat").replace(/\s+/g, " ").trim().slice(0, 60) || "New chat";
        const { data: chat } = await context.supabase
          .from("ai_chats" as any)
          .insert({ user_id: context.userId, title })
          .select("id")
          .single();
        chatId = (chat as any)?.id ?? null;
      } else {
        await context.supabase
          .from("ai_chats" as any)
          .update({ updated_at: new Date().toISOString() })
          .eq("id", chatId)
          .eq("user_id", context.userId);
      }
      await context.supabase.from("ai_messages" as any).insert([
        { user_id: context.userId, role: "user", content: last?.content ?? "", chat_id: chatId },
        { user_id: context.userId, role: "assistant", content: reply, chat_id: chatId },
      ]);
    } catch {
      /* ignore */
    }

    return { reply, truncated, chatId };
  });
