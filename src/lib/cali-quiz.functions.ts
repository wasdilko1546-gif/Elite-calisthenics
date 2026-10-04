import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const AnswerInput = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string().regex(/^q\d{3}$/),
  answer: z.enum(["A", "B", "C", "D"]).nullable(),
});

type PublicQuestion = {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
};

function publicQuestion(question: {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
}): PublicQuestion {
  return {
    id: question.id,
    question: question.question,
    optionA: question.optionA,
    optionB: question.optionB,
    optionC: question.optionC,
    optionD: question.optionD,
    category: question.category,
    difficulty: question.difficulty,
  };
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export const startCaliQuiz = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { CALI_QUIZ_BANK } = await import("./cali-quiz-bank.server");
    const questions = shuffle([
      ...shuffle(CALI_QUIZ_BANK.filter((item) => item.difficulty === "easy")).slice(0, 4),
      ...shuffle(CALI_QUIZ_BANK.filter((item) => item.difficulty === "medium")).slice(0, 3),
      ...shuffle(CALI_QUIZ_BANK.filter((item) => item.difficulty === "hard")).slice(0, 3),
    ]);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin
      .from("cali_quiz_sessions")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .eq("status", "active");
    const { data: session, error } = await supabaseAdmin
      .from("cali_quiz_sessions")
      .insert({ user_id: context.userId, question_ids: questions.map((item) => item.id) })
      .select("id")
      .single();
    if (error || !session) throw new Error("Не удалось начать Cali Quiz");
    return { sessionId: session.id, number: 1, total: 10, question: publicQuestion(questions[0]) };
  });

export const submitCaliQuizAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => AnswerInput.parse(raw))
  .handler(async ({ data, context }) => {
    const { CALI_QUIZ_BANK } = await import("./cali-quiz-bank.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: session, error: sessionError } = await supabaseAdmin
      .from("cali_quiz_sessions")
      .select("question_ids,current_index,question_started_at,status")
      .eq("id", data.sessionId)
      .eq("user_id", context.userId)
      .single();
    if (sessionError || !session || session.status !== "active") throw new Error("Cali Quiz уже завершён или не найден");
    const expectedId = session.question_ids[session.current_index];
    if (expectedId !== data.questionId) throw new Error("Неверный порядок вопроса");
    const question = CALI_QUIZ_BANK.find((item) => item.id === data.questionId);
    if (!question) throw new Error("Вопрос не найден");
    const elapsed = Math.max(0, Math.floor((Date.now() - new Date(session.question_started_at).getTime()) / 1000));
    const seconds = Math.min(20, elapsed);
    const correct = data.answer !== null && elapsed <= 20 && data.answer === question.correctAnswer;
    const xp = !correct ? 0 : seconds <= 5 ? 100 : seconds <= 10 ? 80 : seconds <= 15 ? 60 : 40;
    const { data: result, error } = await supabaseAdmin.rpc("record_cali_quiz_answer", {
      _user_id: context.userId,
      _session_id: data.sessionId,
      _question_id: data.questionId,
      _selected_answer: data.answer as string,
      _is_correct: correct,
      _xp: xp,
      _response_seconds: seconds,
    });
    if (error) throw new Error(error.message);
    const payload = result as Record<string, number | boolean>;
    if (payload.completed) return { ...payload, correct, xp, question: null };
    const ids = session.question_ids;
    const next = CALI_QUIZ_BANK.find((item) => item.id === ids[session.current_index + 1]);
    if (!next) throw new Error("Следующий вопрос не найден");
    return { ...payload, correct, xp, question: publicQuestion(next) };
  });