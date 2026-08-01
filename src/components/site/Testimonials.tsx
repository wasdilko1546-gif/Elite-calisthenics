import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star, Send, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/i18n";
import { toast } from "sonner";

type Review = {
  id: string;
  user_id: string;
  display_name: string;
  rating: number;
  content: string;
  created_at: string;
};

const formatDate = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
};

export function Testimonials() {
  const { lang } = useI18n();
  const L = (en: string, ru: string) => (lang === "ru" ? ru : en);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [me, setMe] = useState<{ id: string; name: string } | null>(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await supabase
      .from("reviews" as any)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(12);
    setReviews((data ?? []) as unknown as Review[]);
  };

  useEffect(() => {
    load();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: p } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("user_id", data.user.id)
        .maybeSingle();
      setMe({
        id: data.user.id,
        name: (p?.display_name as string) || data.user.email?.split("@")[0] || "Athlete",
      });
    });
  }, []);

  const submit = async () => {
    if (!me) {
      toast.info(L("Sign in to leave a review", "Войди, чтобы оставить отзыв"));
      return;
    }
    if (text.trim().length < 4) {
      toast.error(L("Write a bit more", "Напиши хотя бы пару слов"));
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("reviews" as any).insert({
      user_id: me.id,
      display_name: me.name,
      rating,
      content: text.trim(),
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(L("Thanks for the review!", "Спасибо за отзыв!"));
    setText("");
    setRating(5);
    load();
  };

  const demo: (Review & { demo?: true })[] = [
    {
      id: "demo-1", user_id: "demo", display_name: "Ruslan", rating: 5, demo: true,
      created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
      content: L(
        "Went from 2 to 9 strict pull-ups in seven weeks. The program schedule and the rep log keep me honest.",
        "За семь недель вырос с 2 до 9 строгих подтягиваний. Расписание программы и лог повторений реально дисциплинируют.",
      ),
    },
    {
      id: "demo-2", user_id: "demo", display_name: "Nika", rating: 5, demo: true,
      created_at: new Date(Date.now() - 12 * 86400000).toISOString(),
      content: L(
        "The level test built a plan that actually matched my level, and the AI coach fixed my dip technique.",
        "Тест уровня собрал программу точно под меня, а AI-коуч поправил технику на брусьях.",
      ),
    },
    {
      id: "demo-3", user_id: "demo", display_name: "Timur", rating: 4, demo: true,
      created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
      content: L(
        "Streaks and Calists make training addictive. Still early access, but everything I need already works.",
        "Серии и Calists затягивают. Пока ранний доступ, но всё нужное уже работает.",
      ),
    },
  ];

  const shown: (Review & { demo?: true })[] = reviews.length > 0 ? reviews : demo;

  const initials = (n: string) =>
    n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <section id="reviews" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
            <MessageSquare className="h-3 w-3" /> {L("Reviews", "Отзывы")}
          </div>
          <h2 className="mt-5 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            {L("Real athletes,", "Реальные атлеты,")}{" "}
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              {L("real reviews.", "реальные отзывы.")}
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground">
            {L(
              "Every review comes from a verified account on the platform.",
              "Каждый отзыв — от подтверждённого аккаунта на платформе.",
            )}
          </p>
        </div>

        {/* Submit form */}
        <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-border bg-card p-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-semibold">
              {me ? L(`Posting as ${me.name}`, `Отзыв от: ${me.name}`) : L("Leave a review", "Оставить отзыв")}
            </div>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`${n} stars`}
                  className="p-0.5"
                >
                  <Star
                    className={`h-5 w-5 ${n <= rating ? "fill-accent text-accent" : "text-muted-foreground"}`}
                  />
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={L("Share your experience…", "Расскажи о своём опыте…")}
            rows={3}
            maxLength={600}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>{text.length}/600</span>
            <button
              type="button"
              onClick={submit}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-primary px-5 py-2 text-xs font-bold text-primary-foreground disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> {L("Post review", "Отправить")}
            </button>
          </div>
        </div>

        {/* Reviews grid */}
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.length === 0 && (
            <div className="md:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-accent/40 bg-accent/5 p-4 text-center text-xs text-muted-foreground">
              {L(
                "Early access — the reviews below are demo examples. Yours will replace them.",
                "Ранний доступ — отзывы ниже демонстрационные. Твой отзыв заменит их.",
              )}
            </div>
          )}
          {shown.map((r, i) => (
            <motion.article
              key={r.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: Math.min(i * 0.04, 0.3) }}
              className="hover-lift rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground">
                  {initials(r.display_name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold">@{r.display_name}</span>
                    {r.demo && (
                      <span className="rounded-full border border-accent/40 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-accent">
                        {L("Demo", "Демо")}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3 w-3 ${idx < r.rating ? "fill-accent text-accent" : "text-muted-foreground/40"}`}
                      />
                    ))}
                  </div>
                </div>
                <time className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {formatDate(r.created_at)}
                </time>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-foreground/90">{r.content}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
