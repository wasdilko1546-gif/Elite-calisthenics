
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.upgrade_plan_with_calists(text, int, int) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.complete_workout(uuid) FROM PUBLIC, anon;
