CREATE TABLE public.cali_quiz_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_ids text[] NOT NULL CHECK (array_length(question_ids, 1) = 10),
  current_index integer NOT NULL DEFAULT 0 CHECK (current_index BETWEEN 0 AND 10),
  question_started_at timestamptz NOT NULL DEFAULT now(),
  total_xp integer NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  correct_answers integer NOT NULL DEFAULT 0 CHECK (correct_answers BETWEEN 0 AND 10),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed')),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
GRANT SELECT ON public.cali_quiz_sessions TO authenticated;
GRANT ALL ON public.cali_quiz_sessions TO service_role;
ALTER TABLE public.cali_quiz_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quiz sessions own read" ON public.cali_quiz_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.cali_quiz_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.cali_quiz_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id text NOT NULL,
  selected_answer text CHECK (selected_answer IN ('A','B','C','D')),
  is_correct boolean NOT NULL,
  xp_awarded integer NOT NULL DEFAULT 0 CHECK (xp_awarded IN (0,40,60,80,100)),
  response_seconds integer NOT NULL CHECK (response_seconds BETWEEN 0 AND 20),
  answered_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, question_id)
);
GRANT SELECT ON public.cali_quiz_answers TO authenticated;
GRANT ALL ON public.cali_quiz_answers TO service_role;
ALTER TABLE public.cali_quiz_answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quiz answers own read" ON public.cali_quiz_answers FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.cali_quiz_stats (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_xp integer NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  quiz_completed integer NOT NULL DEFAULT 0 CHECK (quiz_completed >= 0),
  correct_answers integer NOT NULL DEFAULT 0 CHECK (correct_answers >= 0),
  total_answers integer NOT NULL DEFAULT 0 CHECK (total_answers >= 0),
  achieved_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cali_quiz_stats TO authenticated;
GRANT ALL ON public.cali_quiz_stats TO service_role;
ALTER TABLE public.cali_quiz_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quiz stats own read" ON public.cali_quiz_stats FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE INDEX cali_quiz_sessions_user_status_idx ON public.cali_quiz_sessions(user_id, status);
CREATE INDEX cali_quiz_answers_session_idx ON public.cali_quiz_answers(session_id);
CREATE INDEX cali_quiz_stats_rank_idx ON public.cali_quiz_stats(total_xp DESC, correct_answers DESC, achieved_at ASC);

CREATE OR REPLACE FUNCTION public.record_cali_quiz_answer(
  _user_id uuid, _session_id uuid, _question_id text, _selected_answer text,
  _is_correct boolean, _xp integer, _response_seconds integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_session public.cali_quiz_sessions;
  v_inserted uuid;
  v_stats public.cali_quiz_stats;
BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Недостаточно прав'; END IF;
  IF _selected_answer IS NOT NULL AND _selected_answer NOT IN ('A','B','C','D') THEN RAISE EXCEPTION 'Недопустимый ответ'; END IF;
  IF _xp NOT IN (0,40,60,80,100) OR _response_seconds NOT BETWEEN 0 AND 20 THEN RAISE EXCEPTION 'Недопустимое начисление'; END IF;
  SELECT * INTO v_session FROM public.cali_quiz_sessions WHERE id=_session_id AND user_id=_user_id FOR UPDATE;
  IF NOT FOUND OR v_session.status <> 'active' THEN RAISE EXCEPTION 'Quiz уже завершён или не найден'; END IF;
  IF v_session.current_index >= 10 OR v_session.question_ids[v_session.current_index+1] <> _question_id THEN RAISE EXCEPTION 'Неверный порядок вопроса'; END IF;
  INSERT INTO public.cali_quiz_answers(session_id,user_id,question_id,selected_answer,is_correct,xp_awarded,response_seconds)
    VALUES(_session_id,_user_id,_question_id,_selected_answer,_is_correct,_xp,_response_seconds)
    ON CONFLICT(session_id,question_id) DO NOTHING RETURNING id INTO v_inserted;
  IF v_inserted IS NULL THEN RAISE EXCEPTION 'Ответ на этот вопрос уже принят'; END IF;
  UPDATE public.cali_quiz_sessions SET current_index=current_index+1,total_xp=total_xp+_xp,
    correct_answers=correct_answers+CASE WHEN _is_correct THEN 1 ELSE 0 END,question_started_at=now()
    WHERE id=_session_id RETURNING * INTO v_session;
  IF v_session.current_index=10 THEN
    UPDATE public.cali_quiz_sessions SET status='completed',completed_at=now() WHERE id=_session_id;
    INSERT INTO public.cali_quiz_stats(user_id,total_xp,quiz_completed,correct_answers,total_answers,achieved_at,updated_at)
      VALUES(_user_id,v_session.total_xp,1,v_session.correct_answers,10,now(),now())
      ON CONFLICT(user_id) DO UPDATE SET total_xp=cali_quiz_stats.total_xp+EXCLUDED.total_xp,
        quiz_completed=cali_quiz_stats.quiz_completed+1,correct_answers=cali_quiz_stats.correct_answers+EXCLUDED.correct_answers,
        total_answers=cali_quiz_stats.total_answers+10,achieved_at=now(),updated_at=now()
      RETURNING * INTO v_stats;
    RETURN jsonb_build_object('completed',true,'sessionXp',v_session.total_xp,'sessionCorrect',v_session.correct_answers,
      'totalXp',v_stats.total_xp,'quizCompleted',v_stats.quiz_completed,'allCorrect',v_stats.correct_answers,'totalAnswers',v_stats.total_answers);
  END IF;
  RETURN jsonb_build_object('completed',false,'sessionXp',v_session.total_xp,'sessionCorrect',v_session.correct_answers,'number',v_session.current_index+1);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_cali_quiz_stats()
RETURNS TABLE(total_xp integer, quiz_completed integer, correct_answers integer, total_answers integer, quiz_rank bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT s.total_xp,s.quiz_completed,s.correct_answers,s.total_answers,
    (SELECT count(*)+1 FROM public.cali_quiz_stats x WHERE x.total_xp>s.total_xp OR (x.total_xp=s.total_xp AND x.correct_answers>s.correct_answers) OR (x.total_xp=s.total_xp AND x.correct_answers=s.correct_answers AND x.achieved_at<s.achieved_at))
  FROM public.cali_quiz_stats s WHERE s.user_id=auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_cali_quiz_leaderboard()
RETURNS TABLE(place bigint, user_id uuid, display_name text, total_xp integer, quiz_completed integer, correct_answers integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT row_number() OVER (ORDER BY s.total_xp DESC,s.correct_answers DESC,s.achieved_at ASC),s.user_id,
    COALESCE(NULLIF(trim(p.display_name),''),'Атлет'),s.total_xp,s.quiz_completed,s.correct_answers
  FROM public.cali_quiz_stats s JOIN public.profiles p ON p.user_id=s.user_id
  WHERE s.quiz_completed>0 ORDER BY s.total_xp DESC,s.correct_answers DESC,s.achieved_at ASC LIMIT 100;
$$;

REVOKE ALL ON FUNCTION public.record_cali_quiz_answer(uuid,uuid,text,text,boolean,integer,integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_my_cali_quiz_stats() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_cali_quiz_leaderboard() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_cali_quiz_answer(uuid,uuid,text,text,boolean,integer,integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_my_cali_quiz_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_cali_quiz_leaderboard() TO anon, authenticated;
