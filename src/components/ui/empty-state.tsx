import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon, action, className, ...props }: EmptyStateProps) {
  return (
    <div className={cn("flex min-w-0 flex-col items-center px-4 py-12 text-center", className)} {...props}>
      {icon && <span aria-hidden="true" className="mb-5 text-muted-foreground [&>svg]:size-9">{icon}</span>}
      <h2 className="heading-display max-w-lg text-2xl">{title}</h2>
      {description && <div className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</div>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}