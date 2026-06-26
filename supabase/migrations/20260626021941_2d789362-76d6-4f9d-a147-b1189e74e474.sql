REVOKE EXECUTE ON FUNCTION public.upgrade_plan_with_calists(text, integer, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.complete_workout(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.upgrade_plan_with_calists(text, integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_workout(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;