CREATE TABLE public.ai_chats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New chat',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_chats TO authenticated;
GRANT ALL ON public.ai_chats TO service_role;

ALTER TABLE public.ai_chats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own chats" ON public.ai_chats
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.ai_messages
  ADD COLUMN IF NOT EXISTS chat_id UUID REFERENCES public.ai_chats(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS ai_messages_chat_idx ON public.ai_messages (chat_id, created_at);
CREATE INDEX IF NOT EXISTS ai_chats_user_idx ON public.ai_chats (user_id, updated_at DESC);