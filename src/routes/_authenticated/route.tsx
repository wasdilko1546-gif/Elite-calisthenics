import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    // Apply pending plan from sessionStorage (e.g. after OAuth redirect)
    if (typeof window !== "undefined") {
      const pending = sessionStorage.getItem("pending_plan");
      if (pending && ["pro", "elite"].includes(pending)) {
        await supabase.from("profiles").update({ plan: pending }).eq("user_id", data.user.id);
        sessionStorage.removeItem("pending_plan");
      }
    }
    return { user: data.user };
  },

  component: () => <Outlet />,
});
