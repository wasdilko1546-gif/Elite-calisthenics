import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Menu, X, Dumbbell, LogOut } from "lucide-react";
import { LanguageToggle, useI18n } from "@/i18n/i18n";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ShareButton } from "@/components/site/ShareButton";

export function Navbar() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const links = [
    { to: "/programs", label: t("nav.programs") },
    { to: "/exercises", label: t("nav.exercises") },
    { to: "/dashboard", label: t("nav.dashboard") },
    { to: "/coach", label: t("nav.coach") },
    { to: "/records", label: t("nav.records") },
    { to: "/menu", label: t("nav.menu") },
    { to: "/leaderboard", label: t("nav.leaderboard") },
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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  };


  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "py-2" : "py-4"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          className={`flex items-center justify-between rounded-2xl px-4 py-3 transition-all duration-500 sm:px-6 ${
            scrolled ? "glass-strong shadow-[var(--shadow-card)]" : "bg-transparent"
          }`}
        >
          <Link to="/" className="group flex items-center gap-2">
            <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-primary)] shadow-[var(--shadow-glow-primary)]">
              <Dumbbell className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-bold tracking-tight">CALISTHENICS</span>
              <span className="text-[10px] font-semibold tracking-[0.3em] text-accent">PRO</span>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <a
                key={l.to}
                href={l.to}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <ShareButton compact />
            <LanguageToggle />
            {userEmail ? (
              <>
                <a href="/profile" className="max-w-[140px] truncate text-sm font-medium text-foreground hover:text-accent" title={userEmail}>
                  {userEmail}
                </a>
                <a href="/app" className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-accent">
                  {t("nav.dashboard") ?? "Dashboard"}
                </a>
                <button type="button" onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-strong px-3 py-2 text-sm font-semibold text-foreground transition-all hover:bg-secondary">
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <>
                <a
                  href="/auth"
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t("nav.signin")}
                </a>
                <a
                  href="/auth"
                  className="group relative inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-all hover:scale-[1.02] hover:bg-accent"
                >
                  {t("nav.cta")}
                  <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
                </a>
              </>
            )}
          </div>


          <div className="flex items-center gap-2 md:hidden">
            <ShareButton compact />
            <LanguageToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              className="grid h-10 w-10 place-items-center rounded-lg border border-border"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-strong mt-2 rounded-2xl p-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {links.map((l) => (
                <a
                  key={l.to}
                  href={l.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-secondary"
                >
                  {l.label}
                </a>
              ))}
              {userEmail ? (
                <button
                  type="button"
                  onClick={() => { setOpen(false); handleLogout(); }}
                  className="mt-2 rounded-lg border border-border-strong px-3 py-3 text-center text-sm font-semibold text-foreground"
                >
                  {t("nav.signout") ?? "Sign out"} · {userEmail}
                </button>
              ) : (
                <a
                  href="/auth"
                  onClick={() => setOpen(false)}
                  className="mt-2 rounded-lg bg-foreground px-3 py-3 text-center text-sm font-semibold text-background"
                >
                  {t("nav.cta")}
                </a>
              )}

            </div>
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}
