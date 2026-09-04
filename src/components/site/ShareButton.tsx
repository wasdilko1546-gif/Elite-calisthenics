import { useState } from "react";
import { Share2, Check, Coins } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useI18n } from "@/i18n/i18n";
import { SITE_URL } from "@/lib/site";

type Props = { compact?: boolean; className?: string };

export function ShareButton({ compact = false, className = "" }: Props) {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const handleShare = async () => {
    if (busy) return;
    setBusy(true);

    // Always share the public production URL — preview URLs are not accessible to other people.
    const url = SITE_URL;
    const title = "Elite Calisthenics";
    const text = L(
      "Train calisthenics on bars with adaptive programs, recovery tracking and seasons. Join me:",
      "Тренируйся на турнике с адаптивными программами, восстановлением и сезонами. Заходи:",
    );

    let shared = false;
    try {
      if (typeof navigator !== "undefined" && (navigator as any).share) {
        await (navigator as any).share({ title, text, url });
        shared = true;
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(`${text} ${url}`);
        toast.success(L("Link copied to clipboard", "Ссылка скопирована"));
        shared = true;
      }
    } catch (e: any) {
      // User cancelled share dialog — don't reward, don't error
      if (e?.name !== "AbortError") {
        toast.error(L("Share failed", "Не удалось поделиться"));
      }
      setBusy(false);
      return;
    }

    if (!shared) {
      setBusy(false);
      return;
    }

    // Claim reward (only when signed in)
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast.info(L("Sign in to earn 100 Calists for sharing!", "Войди, чтобы получать 100 Calists за репост!"));
      setDone(true);
      setBusy(false);
      return;
    }

    const { data, error } = await supabase.rpc("claim_share_reward" as any);
    if (error) {
      toast.error(error.message);
    } else {
      const row = Array.isArray(data) ? data[0] : data;
      const awarded = row?.awarded ?? 0;
      if (awarded > 0) {
        toast.success(L(`+${awarded} Calists for sharing! 🎉`, `+${awarded} Calists за репост! 🎉`));
      } else {
        toast.info(L("Already rewarded today — share again tomorrow!", "Сегодня уже получил — приходи завтра!"));
      }
    }
    setDone(true);
    setBusy(false);
    setTimeout(() => setDone(false), 2500);
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleShare}
        disabled={busy}
        aria-label={L("Share site", "Поделиться")}
        className={`inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent/20 disabled:opacity-50 ${className}`}
      >
        {done ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
        <span className="hidden sm:inline">{L("Share", "Поделиться")}</span>
        <span className="inline-flex items-center gap-0.5 rounded-full bg-accent/20 px-1.5 py-0.5 text-[9px] font-bold">
          <Coins className="h-2.5 w-2.5" />+100
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      disabled={busy}
      className={`group inline-flex items-center gap-2 rounded-full bg-gradient-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow-primary)] transition hover:scale-[1.02] disabled:opacity-60 ${className}`}
    >
      {done ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {L("Share & earn 100 Calists", "Поделиться · 100 Calists")}
    </button>
  );
}
