import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Dumbbell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — Calisthenics Pro" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { lang } = useI18n();
  const navigate = useNavigate();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Supabase places #access_token & type=recovery in the URL hash after the email link.
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (hash.includes("type=recovery") || hash.includes("access_token")) {
      setReady(true);
    } else {
      supabase.auth.getSession().then(({ data }) => setReady(!!data.session));
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(L("Password updated", "Пароль обновлён"));
    navigate({ to: "/app" });
  };

  return (
    <div className="relative min-h-screen bg-background">
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)", opacity: 0.4 }} />
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-12">
        <Link to="/" className="mb-8 flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-primary)] shadow-[var(--shadow-glow-primary)]">
            <Dumbbell className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <span className="text-sm font-bold tracking-tight">CALISTHENICS PRO</span>
        </Link>
        <div className="w-full rounded-3xl border border-border bg-card p-8">
          <h1 className="text-2xl font-bold">{L("Set a new password", "Новый пароль")}</h1>
          {!ready ? (
            <p className="mt-3 text-sm text-muted-foreground">
              {L("This link is invalid or expired. Request a new one from the sign-in page.", "Ссылка недействительна. Запросите новую со страницы входа.")}
            </p>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-3">
              <input
                type="password"
                required
                minLength={6}
                placeholder={L("New password (6+ chars)", "Новый пароль (6+ символов)")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {loading ? L("Saving…", "Сохраняем…") : L("Update password", "Обновить пароль")}
              </button>
            </form>
          )}
          <Link to="/auth" className="mt-4 block text-center text-xs text-muted-foreground hover:text-foreground">
            ← {L("Back to sign in", "Назад ко входу")}
          </Link>
        </div>
      </div>
    </div>
  );
}
