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
      { title: "Elite Calisthenics — Elite Bodyweight Training Platform" },
      {
        name: "description",
        content:
          "The premium calisthenics platform for pull-up bars and parallel bars. Adaptive AI programs from your first pull-up to the front lever.",
      },
      { property: "og:title", content: "Elite Calisthenics — Elite Bodyweight Training" },
      {
        property: "og:description",
        content:
          "Adaptive AI programs, rep-by-rep tracking, and elite progressions for athletes who train on bars.",
      },
      { property: "og:url", content: "https://elite-calisthenics.lovable.app/" },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Elite Calisthenics — Elite Bodyweight Training" },
      { name: "twitter:description", content: "Adaptive AI programs, rep-by-rep tracking, and elite progressions for athletes who train on bars." },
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
