import React from "react";
import { AsciiDiagram, type AsciiDiagramProps } from "./AsciiDiagram";
import { mono } from "@/config/fonts";

export interface WorkflowDiagramProps extends AsciiDiagramProps {
  states?: string[];
}

export const WorkflowDiagram: React.FC<WorkflowDiagramProps> = ({
  states,
  ...diagramProps
}) => {
  return (
    <div className="space-y-4 w-full">
      {states && states.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-lg border border-border/80 bg-card/85 text-xs font-mono">
          <span
            className={`${mono.className} text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mr-1`}
          >
            STATE MACHINE:
          </span>
          {states.map((st, idx) => (
            <React.Fragment key={idx}>
              <span className="px-2 py-0.5 rounded bg-muted/80 border border-border/80 text-foreground/90 text-[11px]">
                {st}
              </span>
              {idx < states.length - 1 && (
                <span className="text-emerald-700 dark:text-emerald-400 font-bold px-0.5">
                  →
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      <AsciiDiagram {...diagramProps} />
    </div>
  );
};
