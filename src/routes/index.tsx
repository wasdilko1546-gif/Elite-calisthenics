import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Programs } from "@/components/site/Programs";
import { Features } from "@/components/site/Features";
import { MotivationBanner } from "@/components/site/MotivationBanner";
import { WhatIsCalisthenics } from "@/components/site/WhatIsCalisthenics";
import { Testimonials } from "@/components/site/Testimonials";
import { Pricing } from "@/components/site/Pricing";
import { Faq } from "@/components/site/Faq";
import { Cta } from "@/components/site/Cta";
import { Footer } from "@/components/site/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Elite Calisthenics — тренировки на турнике" },
      {
        name: "description",
        content:
          "Определи свой уровень, получи подходящий путь тренировок по калистенике и отслеживай реальный прогресс.",
      },
      { property: "og:title", content: "Elite Calisthenics — тренировки на турнике" },
      {
        property: "og:description",
        content:
          "Структурированные программы, учёт повторений и отслеживание прогресса в калистенике.",
      },
      { property: "og:url", content: "https://elite-calisthenics.lovable.app/" },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Elite Calisthenics — тренировки на турнике" },
      { name: "twitter:description", content: "Структурированные программы и отслеживание прогресса в калистенике." },
    ],
    links: [{ rel: "canonical", href: "https://elite-calisthenics.lovable.app/" }],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-background">
      <Navbar />
      <Hero />
      <WhatIsCalisthenics />
      <Programs />
      <Features />
      <MotivationBanner />
      <Testimonials />
      <Pricing />
      <Faq />
      <Cta />
      <Footer />
    </main>
  );
}
