import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const MessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string().min(1).max(4000),
});
const Input = z.object({
  messages: z.array(MessageSchema).min(1).max(40),
});

const SYSTEM_EN = `You are an elite calisthenics coach for pull-up bars and parallel bars.
- Give concrete, safe, progressive advice (sets, reps, tempo, rest, progressions).
- Prefer bodyweight exercises. Warn about injury risks.
- Be concise (max ~200 words) unless the user asks for a full program.
- Reply in the same language as the user (English or Russian).`;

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

    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "system", content: SYSTEM_EN }, ...data.messages],
      }),
    });

    if (res.status === 429) throw new Error("Rate limit reached. Try again in a minute.");
    if (res.status === 402) throw new Error("AI credits exhausted. Please contact support.");
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI error ${res.status}: ${text.slice(0, 200)}`);
    }

    const json = (await res.json()) as any;
    const reply: string = json?.choices?.[0]?.message?.content ?? "";

    // Persist to ai_messages (best-effort)
    try {
      const last = data.messages[data.messages.length - 1];
      await context.supabase.from("ai_messages" as any).insert([
        { user_id: context.userId, role: "user", content: last.content },
        { user_id: context.userId, role: "assistant", content: reply },
      ]);
    } catch {
      /* ignore */
    }

    return { reply };
  });
