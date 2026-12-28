import React from "react";
import { mono } from "@/config/fonts";

export interface DecisionRecordProps {
  number: string;
  area: string;
  technology: string;
  why: string;
  tradeoff?: string;
  outcome?: string;
  className?: string;
}

export const DecisionRecord: React.FC<DecisionRecordProps> = ({
  number,
  area,
  technology,
  why,
  tradeoff,
  outcome,
  className = "",
}) => {
  return (
    <article
      className={`border border-border/80 bg-card/85 rounded-xl p-5 sm:p-6 space-y-4 hover:border-primary/45 transition-colors shadow-sm ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <span
          className={`${mono.className} font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400 select-none`}
        >
          DECISION {number} &bull; {area}
        </span>
        <h3 className="text-sm sm:text-base font-bold text-foreground uppercase tracking-wide">
          {technology}
        </h3>
      </div>

      <div className="space-y-3 text-xs sm:text-sm font-sans">
        <div className="space-y-1">
          <span
            className={`${mono.className} font-mono text-[10px] uppercase tracking-wider text-muted-foreground font-bold block select-none`}
          >
            WHY / RATIONALE
          </span>
          <p className="text-foreground/85 leading-relaxed">{why}</p>
        </div>

        {tradeoff && (
          <div className="space-y-1">
            <span
              className={`${mono.className} font-mono text-[10px] uppercase tracking-wider text-amber-800 dark:text-amber-400 font-bold block select-none`}
            >
              TRADE-OFF ACCEPTED
            </span>
            <p className="text-muted-foreground leading-relaxed">{tradeoff}</p>
          </div>
        )}

        {outcome && (
          <div className="space-y-1">
            <span
              className={`${mono.className} font-mono text-[10px] uppercase tracking-wider text-emerald-800 dark:text-emerald-400 font-bold block select-none`}
            >
              OUTCOME / IMPACT
            </span>
            <p className="text-foreground/85 leading-relaxed">{outcome}</p>
          </div>
        )}
      </div>
    </article>
  );
};
