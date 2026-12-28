import React from "react";
import { mono } from "@/config/fonts";

export interface TechnicalLabelProps {
  children: React.ReactNode;
  variant?: "default" | "emerald" | "amber" | "rose" | "muted";
  size?: "xs" | "sm";
  monoFont?: boolean;
  className?: string;
}

const variantStyles: Record<
  NonNullable<TechnicalLabelProps["variant"]>,
  string
> = {
  default: "border-border/80 bg-muted/75 text-foreground/90",
  emerald:
    "border-emerald-600/35 bg-emerald-500/10 text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.08)]",
  amber:
    "border-amber-600/35 bg-amber-500/10 text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-300",
  rose: "border-rose-600/35 bg-rose-500/10 text-rose-800 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-300",
  muted: "border-border/60 bg-muted/50 text-muted-foreground",
};

const sizeStyles: Record<NonNullable<TechnicalLabelProps["size"]>, string> = {
  xs: "text-[10px] px-2 py-0.5 tracking-wider",
  sm: "text-xs px-2.5 py-1 tracking-wide",
};

export const TechnicalLabel: React.FC<TechnicalLabelProps> = ({
  children,
  variant = "default",
  size = "xs",
  monoFont = true,
  className = "",
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 uppercase font-medium border rounded select-none ${
        monoFont ? `${mono.className} font-mono` : ""
      } ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
};
