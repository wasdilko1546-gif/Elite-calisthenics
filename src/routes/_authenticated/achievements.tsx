import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Lock, Coins, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { useI18n } from "@/i18n/i18n";
import { achievementIcons, runAchievementCheck, type Achievement } from "@/lib/achievements";

export const Route = createFileRoute("/_authenticated/achievements")({
  head: () => ({
    meta: [
      { title: "Achievements — Calisthenics Pro" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AchievementsPage,
});

function AchievementsPage() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [unlocked, setUnlocked] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    const { data: defs } = await supabase
      .from("achievements" as any)
      .select("*")
      .order("calists_reward", { ascending: true });
    setAchievements((defs ?? []) as unknown as Achievement[]);
    if (u.user) {
      const { data: my } = await supabase
        .from("user_achievements" as any)
        .select("achievement_id,unlocked_at")
        .eq("user_id", u.user.id);
      const map: Record<string, string> = {};
      ((my ?? []) as any[]).forEach((r) => (map[r.achievement_id] = r.unlocked_at));
      setUnlocked(map);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const refresh = async () => {
    setBusy(true);
    await runAchievementCheck(lang);
    await load();
    setBusy(false);
  };

  const unlockedCount = Object.keys(unlocked).length;

  return (
    <SiteLayout>
      <PageHeader
        eyebrow={L("Milestones", "Вехи")}
        title={L("Achievements", "Достижения")}
        subtitle={L(
          "Unlock badges as you build the body you train for.",
          "Открывай значки, пока строишь тело, ради которого тренируешься.",
        )}
      />
      <section className="pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-border bg-card p-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                {L("Progress", "Прогресс")}
              </p>
              <p className="mt-1 text-lg font-bold">
                <span className="text-accent">{unlockedCount}</span>
                <span className="text-muted-foreground"> / {achievements.length}</span>
              </p>
            </div>
            <button
              onClick={refresh}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full border border-border-strong px-4 py-2 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
              {L("Check progress", "Проверить прогресс")}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((a) => {
              const Icon = achievementIcons[a.icon] ?? achievementIcons.trophy;
              const isUnlocked = !!unlocked[a.id];
              return (
                <div
                  key={a.id}
                  className={`relative rounded-2xl border p-5 transition ${
                    isUnlocked
                      ? "border-accent/40 bg-card shadow-[var(--shadow-glow-primary)]"
                      : "border-border bg-card/40 opacity-70"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${
                        isUnlocked
                          ? "bg-[var(--gradient-primary)] text-primary-foreground"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {isUnlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold">{lang === "ru" ? a.name_ru : a.name_en}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {lang === "ru" ? a.description_ru : a.description_en}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        {a.calists_reward > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">
                            <Coins className="h-3 w-3" />+{a.calists_reward}
                          </span>
                        )}
                        {isUnlocked && (
                          <span className="text-[10px] uppercase tracking-wider text-accent">
                            {L("unlocked", "получено")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
