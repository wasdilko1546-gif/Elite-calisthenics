import type { HTMLAttributes } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface SkeletonCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  variant?: "stat" | "content";
  label?: string;
}

export function SkeletonCard({ variant = "content", label = "Loading", className, ...props }: SkeletonCardProps) {
  return (
    <div role="status" aria-label={label} className={cn("surface-card min-w-0 p-5", className)} {...props}>
      <div aria-hidden="true">
        <Skeleton className="h-3 w-28 bg-muted" />
        <Skeleton className="mt-4 h-8 w-24 bg-muted" />
        {variant === "content" && <Skeleton className="mt-5 h-24 w-full bg-muted" />}
        <Skeleton className="mt-3 h-3 w-3/4 bg-muted" />
      </div>
    </div>
  );
}