import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  title: ReactNode;
  eyebrow?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  headingLevel?: 1 | 2 | 3;
  headingId?: string;
}

export function SectionHeader({ title, eyebrow, subtitle, actions, headingLevel = 2, headingId, className, ...props }: SectionHeaderProps) {
  const Heading = headingLevel === 1 ? "h1" : headingLevel === 3 ? "h3" : "h2";
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-5", className)} {...props}>
      <div className="min-w-0 max-w-3xl">
        {eyebrow && <p className="eyebrow-label mb-3">{eyebrow}</p>}
        <Heading id={headingId} className="heading-display text-3xl sm:text-4xl">{title}</Heading>
        {subtitle && <div className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{subtitle}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}