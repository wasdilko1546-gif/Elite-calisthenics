import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
}) {
  return (
    <header className="relative pt-32 pb-12 sm:pt-40 sm:pb-16">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: "var(--gradient-hero)", opacity: 0.5 }}
      />
      <div className="page-enter mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-4 text-4xl font-bold tracking-[-0.03em] sm:text-5xl lg:text-6xl">
          <span className="text-gradient">{title}</span>
        </h1>
        {subtitle && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>

    </header>
  );
}

export function difficultyBadge(d: "Beginner" | "Intermediate" | "Advanced") {
  const map = {
    Beginner: "bg-sky-400/10 text-sky-300 border-sky-400/30",
    Intermediate: "bg-indigo-400/10 text-indigo-300 border-indigo-400/30",
    Advanced: "bg-emerald-300/10 text-emerald-300 border-emerald-300/30",
  } as const;
  return `inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${map[d]}`;
}
