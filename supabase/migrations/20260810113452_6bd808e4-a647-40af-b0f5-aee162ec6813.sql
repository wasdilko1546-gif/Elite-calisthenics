GRANT SELECT, INSERT ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;

CREATE POLICY "Users can create their own pending payments"
ON public.payments FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id AND status = 'pending');