"use client";

import { motion } from "motion/react";

import { GooeyTooltip } from "@/components/ui/GooeyTooltip";
import { cn } from "@/lib/utils";
import type { TechBadgeSize, TechVisual } from "@/types/tech";

interface TechBadgeProps {
  tech: TechVisual;
  size?: TechBadgeSize;
  delay?: number;
}

const sizeClasses: Record<TechBadgeSize, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-3 py-1.5 text-sm",
  lg: "px-3.5 py-2 text-sm",
};

const iconSizes: Record<TechBadgeSize, string> = {
  sm: "0.9rem",
  md: "0.95rem",
  lg: "1rem",
};

const MONOCHROME_ICON_COLORS = new Set([
  "#000000",
  "#010101",
  "#161618",
  "#181717",
  "#ffffff",
  "#fff",
  "#000",
]);

function resolveSafeIconColor(color?: string): string {
  if (!color) {
    return "currentColor";
  }
  return MONOCHROME_ICON_COLORS.has(color.trim().toLowerCase())
    ? "currentColor"
    : color;
}

export const TechBadge = ({ tech, size = "md", delay = 0 }: TechBadgeProps) => {
  const Icon = tech.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.05, y: -2 }}
      transition={{ type: "spring", stiffness: 300, damping: 20, delay }}
      viewport={{ once: true, margin: "-50px" }}
      className="relative"
    >
      <GooeyTooltip label={tech.description} side="top">
        <span
          aria-label={`${tech.name}: ${tech.description}`}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/90 text-card-foreground shadow-2xs transition-colors duration-150 ease-out hover:border-primary/50 hover:bg-primary/10",
            sizeClasses[size],
          )}
        >
          <Icon
            style={{
              color: resolveSafeIconColor(tech.color),
              fontSize: iconSizes[size],
              flexShrink: 0,
            }}
            className="opacity-90"
            aria-hidden="true"
          />
          <span className="font-medium">{tech.name}</span>
        </span>
      </GooeyTooltip>
    </motion.div>
  );
};
