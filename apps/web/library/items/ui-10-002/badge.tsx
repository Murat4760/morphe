import * as React from "react";

import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link";

const BADGE_BASE =
  "focus:ring-ring inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none";

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default:
    "bg-primary text-primary-foreground hover:bg-primary/80 border-transparent shadow",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-transparent",
  destructive:
    "bg-destructive text-destructive-foreground hover:bg-destructive/80 border-transparent shadow",
  outline: "text-foreground",
  ghost:
    "border-transparent hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
  link: "border-transparent text-primary underline-offset-4 hover:underline",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant;
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(BADGE_BASE, BADGE_VARIANTS[variant], className)}
      {...props}
    />
  );
}

export { Badge };
