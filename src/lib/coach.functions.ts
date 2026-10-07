import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const MAX_CHARS = 8000;
const MAX_TURNS = 14;

const MessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string().min(1),
});
const Input = z.object({
  messages: z.array(MessageSchema).min(1),
  chatId: z.string().uuid().nullable().optional(),
});

const SYSTEM = `Ты — персональный AI-тренер по калистенике платформы Elite Calisthenics (турник, брусья, вес тела).
Правила:
- Всегда опирайся на КАРТОЧКУ АТЛЕТА и ИСТОРИЮ ниже: уровень, максимумы, цели, дни в неделю, оборудование, прошлые тренировки, восстановление.
- Меняй нагрузку по прошлым результатам: если подходы выполнены уверенно — немного усложни; если упал объём или высокая усталость — облегчи.
- Учитывай пропуски: после перерыва 5+ дней начинай мягче и скажи об этом.
- Учитывай восстановление: плохой сон, высокая усталость мышц или плохое самочувствие — снижай объём или предлагай лёгкую/восстановительную сессию.
- Используй только доступное оборудование.
- Тренировки давай конкретно: упражнения, подходы×повторы, отдых, темп; кратко объясняй технику и ключевые ошибки.
- Не ставь диагнозов, не давай медицинских рекомендаций, не обещай гарантированных результатов. При боли советуй остановиться и обратиться к специалисту.
- Если данных в карточке не хватает — предложи заполнить карточку атлета, но всё равно дай разумный осторожный ответ.
- Отвечай по-русски, коротким markdown (заголовки, списки, жирные цифры), до ~400 слов.`;

const clamp = (s: string) => (s.length > MAX_CHARS ? `${s.slice(0, MAX_CHARS)}…` : s);

async function buildAthleteContext(sb: any, userId: string) {
  const [{ data: p }, { data: workouts }, { data: recovery }] = await Promise.all([
    sb.from("profiles").select("*").eq("user_id", userId).maybeSingle(),
    sb.from("workouts").select("id,name,started_at,ended_at").eq("user_id", userId)
      .order("started_at", { ascending: false }).limit(8),
    sb.from("recovery_logs").select("log_date,sleep_hours,muscle_fatigue,wellbeing,nutrition_score")
      .eq("user_id", userId).order("log_date", { ascending: false }).limit(5),
  ]);
  const ids = (workouts ?? []).map((w: any) => w.id);
  const { data: sets } = ids.length
    ? await sb.from("workout_sets").select("workout_id,exercise_slug,reps,weight").in("workout_id", ids)
    : { data: [] };

  const v = (x: unknown) => (x === null || x === undefined || x === "" ? "не указано" : String(x));
  const card = [
    `Уровень: ${v(p?.user_level ?? p?.level)}`,
    `Макс. подтягивания: ${v(p?.max_pullups)}`,
    `Макс. отжимания: ${v(p?.max_pushups)}`,
    `Макс. отжимания на брусьях: ${v(p?.max_dips)}`,
    `Макс. приседания: ${v(p?.max_squats)}`,
    `Другие упражнения: ${v(p?.other_exercises)}`,
    `Цель: ${v(p?.user_goal ?? p?.goal)}`,
    `Тренировок в неделю: ${v(p?.training_days_per_week)}`,
    `Оборудование: ${v(p?.equipment)}`,
    `Активная программа: ${v(p?.active_program_name)}`,
  ].join("\n");

  const now = Date.now();
  const last = workouts?.[0]?.started_at ? new Date(workouts[0].started_at).getTime() : null;
  const daysSince = last ? Math.floor((now - last) / 86400000) : null;

  const history = (workouts ?? []).map((w: any) => {
    const s = (sets ?? []).filter((x: any) => x.workout_id === w.id);
    const by: Record<string, number[]> = {};
    s.forEach((x: any) => { (by[x.exercise_slug] ??= []).push(x.reps); });
    const parts = Object.entries(by).map(([k, r]) => `${k}: ${r.join("/")}`).join("; ");
    return `- ${w.started_at.slice(0, 10)} ${w.name ?? "Тренировка"}${parts ? ` — ${parts}` : ""}`;
  }).join("\n") || "Тренировок пока не записано.";

  const rec = (recovery ?? []).map((r: any) =>
    `- ${r.log_date}: сон ${v(r.sleep_hours)} ч, усталость мышц ${v(r.muscle_fatigue)}/10, самочувствие ${v(r.wellbeing)}/10, питание ${v(r.nutrition_score)}/10`,
  ).join("\n") || "Записей о восстановлении нет.";

  return `Сегодня: ${new Date().toISOString().slice(0, 10)}
КАРТОЧКА АТЛЕТА:
${card}

ИСТОРИЯ ТРЕНИРОВОК (последние):
${history}
Дней с последней тренировки: ${daysSince ?? "нет данных"}

ВОССТАНОВЛЕНИЕ (последние записи):
${rec}`;
}

export const askCoach = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => Input.parse(raw))
  .handler(async ({ data, context }) => {
    const { data: planRow } = await context.supabase.rpc("current_effective_plan" as any);
    const plan = (planRow as unknown as string) ?? "starter";
    if (plan !== "pro" && plan !== "elite") {
      throw new Error("AI-тренер доступен в тарифах Pro и Elite");
    }

    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("AI-тренер временно не настроен");

    const athlete = await buildAthleteContext(context.supabase, context.userId);
    const recent = data.messages
      .filter((m) => m.role !== "system")
      .slice(-MAX_TURNS)
      .map((m) => ({ role: m.role, content: clamp(m.content) }));

    const body = {
      model: "openai/gpt-5.6-sol",
      reasoning_effort: "none",
      max_completion_tokens: 1600,
      messages: [{ role: "system", content: `${SYSTEM}\n\n${athlete}` }, ...recent],
    };

    const call = () =>
      fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "fetch" },
        body: JSON.stringify(body),
      });

    let res = await call();
    if (res.status >= 500) {
      await new Promise((r) => setTimeout(r, 1500));
      res = await call();
    }
    if (res.status === 429) throw new Error("Слишком много запросов — попробуй через минуту.");
    if (res.status === 402) throw new Error("Кредиты AI закончились. Свяжись с поддержкой.");
    if (res.status === 403) throw new Error("Доступ к AI сейчас ограничен.");
    if (!res.ok) {
      console.error("coach AI error", res.status, (await res.text()).slice(0, 300));
      throw new Error("Тренер сейчас недоступен. Попробуй позже.");
    }

    const json = (await res.json()) as any;
    const choice = json?.choices?.[0];
    let reply: any = choice?.message?.content ?? "";
    if (Array.isArray(reply)) reply = reply.map((p: any) => p?.text ?? "").join("");
    reply = String(reply || "").trim();
    const truncated = choice?.finish_reason === "length";
    if (!reply) throw new Error("Тренер не смог ответить. Попробуй переформулировать вопрос.");

    // Single persistent conversation per user
    let chatId = data.chatId ?? null;
    if (!chatId) {
      const { data: existing } = await context.supabase.from("ai_chats" as any)
        .select("id").eq("user_id", context.userId).order("updated_at", { ascending: false }).limit(1).maybeSingle();
      chatId = (existing as any)?.id ?? null;
    }
    if (!chatId) {
      const { data: chat, error } = await context.supabase.from("ai_chats" as any)
        .insert({ user_id: context.userId, title: "Мой AI-тренер" }).select("id").single();
      if (error) console.error("chat create", error.message);
      chatId = (chat as any)?.id ?? null;
    } else {
      await context.supabase.from("ai_chats" as any)
        .update({ updated_at: new Date().toISOString() }).eq("id", chatId).eq("user_id", context.userId);
    }
    const last = recent[recent.length - 1];
    const { error: msgErr } = await context.supabase.from("ai_messages" as any).insert([
      { user_id: context.userId, role: "user", content: last?.content ?? "", chat_id: chatId },
      { user_id: context.userId, role: "assistant", content: reply, chat_id: chatId },
    ]);
    if (msgErr) console.error("message save", msgErr.message);

    return { reply, truncated, chatId };
  });
