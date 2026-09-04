import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { toast } from "sonner";

export function OnboardingDialog({ onDone }: { onDone?: () => void }) {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [level, setLevel] = useState("beginner");
  const [goal, setGoal] = useState("first-pullup");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [pullups, setPullups] = useState("");
  const [dips, setDips] = useState("");
  const [pushups, setPushups] = useState("");
  const [saving, setSaving] = useState(false);

  const num = (v: string, max: number) => {
    const n = Math.round(Number(v));
    if (!Number.isFinite(n) || n <= 0) return null;
    return Math.min(n, max);
  };


  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.from("profiles").select("onboarded, display_name").eq("user_id", u.user.id).maybeSingle();
      if (data && !(data as any).onboarded) {
        setName(data.display_name ?? "");
        setOpen(true);
      }
    })();
  }, []);

  const recommend = (lvl: string, g: string) => {
    if (g === "first-pullup" || lvl === "beginner") return "first-pull-up";
    if (g === "muscle") return "muscle-growth";
    if (g === "skills") return "muscle-up";
    return "ten-pull-ups";
  };

  const finish = async () => {
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    await supabase
      .from("profiles")
      .update({
        display_name: name || undefined,
        level,
        goal,
        onboarded: true,
        age: num(age, 100),
        height_cm: num(height, 250),
        weight_kg: num(weight, 300),
        max_pullups: num(pullups, 100),
        max_dips: num(dips, 200),
        max_pushups: num(pushups, 300),
      })
      .eq("user_id", u.user.id);
    setSaving(false);
    setOpen(false);
    toast.success(L("Welcome aboard!", "Добро пожаловать!"));
    onDone?.();
    // Hand off to the level test so the AI builds a personal program right away.
    window.location.href = "/level-test";
  };

  const slug = recommend(level, goal);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md border-border bg-card">
        <DialogHeader>
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-primary">
            <Sparkles className="h-6 w-6 text-primary-foreground" />
          </div>
          <DialogTitle className="text-2xl">{L("Welcome to Elite Calisthenics", "Добро пожаловать!")}</DialogTitle>
          <DialogDescription>{L("Tell us about yourself — we'll recommend a program.", "Расскажите о себе — подберём программу.")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{L("Your name", "Ваше имя")}</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{L("Current level", "Текущий уровень")}</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { v: "beginner", l: L("Beginner", "Начинающий") },
                { v: "intermediate", l: L("Intermediate", "Средний") },
                { v: "advanced", l: L("Advanced", "Продвинутый") },
              ].map((o) => (
                <button key={o.v} onClick={() => setLevel(o.v)} className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${level === o.v ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
                  {o.l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{L("Main goal", "Главная цель")}</label>
            <select value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
              <option value="first-pullup">{L("First pull-up", "Первое подтягивание")}</option>
              <option value="strength">{L("Build strength", "Набрать силу")}</option>
              <option value="muscle">{L("Gain muscle", "Набрать массу")}</option>
              <option value="skills">{L("Master skills (lever, muscle-up)", "Освоить элементы")}</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { l: L("Age", "Возраст"), v: age, set: setAge, max: 100 },
              { l: L("Height, cm", "Рост, см"), v: height, set: setHeight, max: 250 },
              { l: L("Weight, kg", "Вес, кг"), v: weight, set: setWeight, max: 300 },
            ].map((f) => (
              <div key={f.l}>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{f.l}</label>
                <input
                  type="number"
                  min={0}
                  max={f.max}
                  value={f.v}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { l: L("Pull-ups", "Подтягивания"), v: pullups, set: setPullups, max: 100 },
              { l: L("Dips", "Брусья"), v: dips, set: setDips, max: 200 },
              { l: L("Push-ups", "Отжимания"), v: pushups, set: setPushups, max: 300 },
            ].map((f) => (
              <div key={f.l}>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{f.l}</label>
                <input
                  type="number"
                  min={0}
                  max={f.max}
                  value={f.v}
                  onChange={(e) => f.set(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 text-xs">
            {L("Recommended program:", "Рекомендуем программу:")}{" "}
            <a href={`/programs/${slug}`} className="font-bold text-accent underline">{slug}</a>
          </div>

          <button onClick={finish} disabled={saving} className="w-full rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50">
            {saving
              ? L("Saving…", "Сохраняем…")
              : L("Build my program", "Собрать мою программу")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
