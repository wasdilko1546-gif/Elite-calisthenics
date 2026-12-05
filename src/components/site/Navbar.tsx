import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, LogOut, HelpCircle } from "lucide-react";
import { LanguageToggle, useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShareButton } from "@/components/site/ShareButton";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import logoAsset from "@/assets/logo.png.asset.json";

export function Navbar() {
  const { t, lang, fullLang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const links = [
    { to: "/programs", label: t("nav.programs") },
    { to: "/exercises", label: t("nav.exercises") },
    { to: "/guides", label: L("Guides", "Гайды") },
    { to: "/level-test", label: L("Level test", "Тест уровня") },
    { to: "/challenge-30", label: fullLang === "uz" ? "30 kunlik chellenj" : L("30-Day Challenge", "Челлендж 30 дней") },
    { to: "/challenges", label: L("Challenges", "Вызовы") },
    { to: "/app", label: L("Training", "Тренировка") },
    { to: "/calendar", label: L("Calendar", "Календарь") },
    { to: "/dashboard", label: L("Athlete overview · Pro", "Обзор атлета · Pro") },
    { to: "/how-to-use", label: L("How to use the site", "Как пользоваться сайтом") },


    { to: "/coach", label: t("nav.coach") },
    { to: "/records", label: t("nav.records") },
    { to: "/menu", label: t("nav.menu") },
    { to: "/leaderboard", label: t("nav.leaderboard") },
    { to: "/athletes", label: L("Athletes", "Атлеты") },
    { to: "/#pricing", label: t("nav.pricing") },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Close menu on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success(L("Signed out", "Вы вышли"));
    setOpen(false);
    navigate({ to: "/" });
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "py-2" : "py-4"}`}
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <nav
          className={`grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded-2xl px-3 py-2.5 transition-all duration-500 sm:px-6 sm:py-3 ${
            scrolled ? "glass-strong shadow-[var(--shadow-card)]" : "bg-transparent"
          }`}
        >
          <Link to="/" className="group flex min-w-0 items-center gap-2">
            <div className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-[0_0_20px_-4px_rgba(59,130,246,0.5)] ring-1 ring-white/80">
              <img
                src={logoAsset.url}
                alt="Elite Calisthenics"
                width={44}
                height={44}
                className="h-9 w-9 object-contain"
              />
            </div>
            <div className="hidden min-w-0 flex-col leading-none sm:flex">
              <span className="truncate text-sm font-bold tracking-tight">ELITE</span>
              <span className="text-[10px] font-semibold tracking-[0.3em] text-accent">CALISTHENICS</span>
            </div>
          </Link>

          <div />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href="/how-to-use"
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent/20"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{L("How to use", "Как пользоваться")}</span>
            </a>
            <ShareButton compact />
            <ThemeToggle />
            <LanguageToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={L("Toggle menu", "Меню")}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-background px-3 py-2 text-xs font-semibold transition hover:bg-secondary"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span className="hidden sm:inline">{L("Menu", "Меню")}</span>
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="glass-strong mt-2 rounded-2xl p-4"
            >
              <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                {links.map((l) => (
                  <a
                    key={l.to}
                    href={l.to}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/90 transition hover:bg-secondary"
                  >
                    {l.label}
                  </a>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                {userEmail ? (
                  <>
                    <a
                      href="/profile"
                      onClick={() => setOpen(false)}
                      className="truncate rounded-full border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary"
                      title={userEmail}
                    >
                      {userEmail}
                    </a>
                    <a
                      href="/app"
                      onClick={() => setOpen(false)}
                      className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-accent"
                    >
                      {t("nav.dashboard")}
                    </a>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border-strong px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-secondary"
                    >
                      <LogOut className="h-3.5 w-3.5" /> {t("nav.signout") ?? L("Sign out", "Выйти")}
                    </button>
                  </>
                ) : (
                  <>
                    <a
                      href="/auth"
                      onClick={() => setOpen(false)}
                      className="rounded-full border border-border-strong px-4 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
                    >
                      {t("nav.signin")}
                    </a>
                    <a
                      href="/auth"
                      onClick={() => setOpen(false)}
                      className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-accent"
                    >
                      {t("nav.cta")}
                    </a>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
