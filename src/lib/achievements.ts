import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trophy, Dumbbell, Flame, Coins, Sparkles, Award } from "lucide-react";

export const achievementIcons: Record<string, any> = {
  dumbbell: Dumbbell,
  trophy: Trophy,
  flame: Flame,
  coins: Coins,
  sparkles: Sparkles,
  award: Award,
};

export type Achievement = {
  id: string;
  name_en: string;
  name_ru: string;
  description_en: string;
  description_ru: string;
  icon: string;
  calists_reward: number;
  condition_type: string;
  condition_value: number;
};

export type UserAchievement = {
  achievement_id: string;
  unlocked_at: string;
};

export async function runAchievementCheck(lang: "en" | "ru" = "en") {
  const { data, error } = await supabase.rpc("check_and_unlock_achievements" as any);
  if (error) return;
  const list = (data ?? []) as { achievement_id: string; calists_awarded: number }[];
  if (list.length === 0) return;
  const { data: defs } = await supabase.from("achievements" as any).select("id,name_en,name_ru");
  const byId: Record<string, any> = {};
  ((defs ?? []) as any[]).forEach((d) => (byId[d.id] = d));
  for (const u of list) {
    const def = byId[u.achievement_id];
    const name = def ? (lang === "ru" ? def.name_ru : def.name_en) : u.achievement_id;
    toast.success(
      lang === "ru"
        ? `🏆 Достижение: ${name}${u.calists_awarded ? ` (+${u.calists_awarded} Calists)` : ""}`
        : `🏆 Achievement: ${name}${u.calists_awarded ? ` (+${u.calists_awarded} Calists)` : ""}`,
      { duration: 5000 },
    );
  }
}
