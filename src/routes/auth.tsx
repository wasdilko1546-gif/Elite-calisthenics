import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Dumbbell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useI18n } from "@/i18n/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Calisthenics Pro" },
      { name: "description", content: "Sign in or create your Calisthenics Pro account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const sendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(lang === "ru" ? "Письмо отправлено — проверьте почту" : "Reset link sent — check your email");
    setMode("signin");
  };
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  useEffect(() => {
    // Read ?plan= from URL
    const params = new URLSearchParams(window.location.search);
    const plan = params.get("plan");
    if (plan && ["starter", "pro", "elite"].includes(plan)) {
      setSelectedPlan(plan);
      if (plan !== "starter") setMode("signup");
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/app" });
    });
  }, [navigate]);

  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);

  const applySelectedPlan = async () => {
    if (!selectedPlan || selectedPlan === "starter") return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    await supabase.from("profiles").update({ plan: selectedPlan }).eq("user_id", u.user.id);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/app",
            data: { display_name: name || email.split("@")[0] },
          },
        });
        if (error) throw error;
        await applySelectedPlan();
        toast.success(L("Account created!", "Аккаунт создан!"));
        navigate({ to: "/app" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await applySelectedPlan();
        navigate({ to: "/app" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setLoading(true);
    if (selectedPlan) sessionStorage.setItem("pending_plan", selectedPlan);
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/app" });
    if (r.error) {
      toast.error(r.error.message || "Google sign-in failed");
      setLoading(false);
      return;
    }
    if (!r.redirected) {
      await applySelectedPlan();
      navigate({ to: "/app" });
    }
  };


  return (
    <div className="relative min-h-screen bg-background">
      <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)", opacity: 0.4 }} />
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-12">
        <Link to="/" className="mb-8 flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-primary)] shadow-[var(--shadow-glow-primary)]">
            <Dumbbell className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-bold tracking-tight">CALISTHENICS</span>
            <span className="text-[10px] font-semibold tracking-[0.3em] text-accent">PRO</span>
          </div>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-card)]"
        >
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === "signin" ? L("Welcome back", "С возвращением") : L("Create your account", "Создайте аккаунт")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "signin"
              ? L("Sign in to keep training.", "Войдите, чтобы продолжить тренировки.")
              : L("50 Calists waiting — get started.", "50 Calists в подарок при регистрации.")}
          </p>

          {selectedPlan && selectedPlan !== "starter" && (
            <div className="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-xs text-foreground">
              {L(
                `Selected plan: ${selectedPlan.toUpperCase()}. It will be activated after sign-in.`,
                `Выбранный тариф: ${selectedPlan.toUpperCase()}. Он активируется после входа.`
              )}
            </div>
          )}


          <button
            type="button"
            onClick={google}
            disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border-strong bg-background px-6 py-3 text-sm font-semibold transition hover:bg-secondary disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              <path fill="#EA4335" d="M12 10.2v3.92h5.45c-.24 1.27-1.7 3.73-5.45 3.73-3.28 0-5.96-2.72-5.96-6.06s2.68-6.06 5.96-6.06c1.86 0 3.11.79 3.83 1.47l2.6-2.5C16.86 3.2 14.66 2.2 12 2.2 6.94 2.2 2.85 6.3 2.85 11.36S6.94 20.52 12 20.52c6.93 0 9.5-4.86 9.5-7.4 0-.5-.05-.88-.12-1.26H12Z"/>
            </svg>
            {L("Continue with Google", "Войти через Google")}
          </button>

          <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-wider text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            {L("or", "или")}
            <div className="h-px flex-1 bg-border" />
          </div>

          {mode === "forgot" ? (
            <form onSubmit={sendReset} className="space-y-3">
              <input
                type="email" required placeholder="you@email.com" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              />
              <button type="submit" disabled={loading}
                className="w-full rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
                {loading ? L("Sending…", "Отправляем…") : L("Send reset link", "Отправить ссылку")}
              </button>
              <button type="button" onClick={() => setMode("signin")} className="block w-full text-center text-xs text-muted-foreground hover:text-foreground">
                ← {L("Back to sign in", "Назад ко входу")}
              </button>
            </form>
          ) : (
            <>
              <form onSubmit={submit} className="space-y-3">
                {mode === "signup" && (
                  <input
                    type="text" placeholder={L("Display name", "Имя")} value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                  />
                )}
                <input
                  type="email" required placeholder="you@email.com" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
                <input
                  type="password" required minLength={6}
                  placeholder={L("Password (6+ chars)", "Пароль (6+ символов)")}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
                <button type="submit" disabled={loading}
                  className="w-full rounded-full bg-[var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow-primary)] transition hover:scale-[1.01] disabled:opacity-50">
                  {loading
                    ? L("Please wait…", "Подождите…")
                    : mode === "signin" ? L("Sign in", "Войти") : L("Create account", "Создать аккаунт")}
                </button>
                {mode === "signin" && (
                  <button type="button" onClick={() => setMode("forgot")}
                    className="block w-full text-center text-xs text-muted-foreground hover:text-accent">
                    {L("Forgot password?", "Забыли пароль?")}
                  </button>
                )}
              </form>

              <p className="mt-5 text-center text-xs text-muted-foreground">
                {mode === "signin" ? L("No account yet?", "Нет аккаунта?") : L("Already have one?", "Уже есть аккаунт?")}{" "}
                <button type="button"
                  onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                  className="font-semibold text-primary hover:text-primary-glow">
                  {mode === "signin" ? L("Create one", "Создать") : L("Sign in", "Войти")}
                </button>
              </p>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
