import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  icon?: ReactNode;
}

export function StatCard({ label, value, detail, icon, className, ...props }: StatCardProps) {
  return (
    <div className={cn("surface-card min-w-0 p-5", className)} {...props}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {icon && <span aria-hidden="true" className="shrink-0 text-accent [&>svg]:size-4">{icon}</span>}
      </div>
      <div className="numbers-tabular mt-4 break-words text-3xl font-semibold leading-none">{value}</div>
      {detail && <div className="mt-3 text-xs leading-relaxed text-muted-foreground">{detail}</div>}
    </div>
  );
}