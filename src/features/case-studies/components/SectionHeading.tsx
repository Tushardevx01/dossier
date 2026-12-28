import React from "react";
import { nasalization } from "@/config/fonts";
import { TechnicalLabel } from "./TechnicalLabel";

export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  badge?: string;
  action?: React.ReactNode;
  id?: string;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  title,
  subtitle,
  badge,
  action,
  className = "",
}) => {
  return (
    <div className={`space-y-3 pb-2 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2
            className={`${nasalization.className} text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground uppercase tracking-tight`}
          >
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {badge && <TechnicalLabel variant="emerald">{badge}</TechnicalLabel>}
          {action}
        </div>
      </div>

      {subtitle && (
        <p className="text-sm sm:text-base text-muted-foreground font-sans max-w-[760px] leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
