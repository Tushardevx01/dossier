import React from "react";
import { AsciiDiagram, type AsciiDiagramProps } from "./AsciiDiagram";
import { mono } from "@/config/fonts";

export interface ArchitectureDiagramProps extends AsciiDiagramProps {
  layers?: { num?: string; title: string; desc: string }[];
}

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  layers,
  ...diagramProps
}) => {
  return (
    <div className="space-y-6 w-full">
      {/* Primary Visual Breakout Diagram */}
      <AsciiDiagram variant="breakout" {...diagramProps} />

      {/* Layer / Component Matrix Breakdown */}
      {layers && layers.length > 0 && (
        <div className="rounded-xl border border-border/80 bg-card/85 shadow-sm divide-y divide-border/75 overflow-hidden">
          <div className="px-4 py-2.5 bg-muted/50 border-b border-border/80 flex items-center justify-between">
            <span
              className={`${mono.className} font-mono text-[11px] uppercase tracking-wider text-muted-foreground font-semibold`}
            >
              SYSTEM SUBSYSTEMS &amp; RESPONSIBILITIES
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {layers.length} SUBSYSTEMS SPECIFIED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border/75">
            {layers.map((layer, idx) => (
              <div
                key={idx}
                className="p-4 space-y-1.5 hover:bg-muted/35 transition-colors overflow-hidden min-w-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`${mono.className} font-mono text-xs text-emerald-700 dark:text-emerald-400 font-bold shrink-0`}
                  >
                    {layer.num || String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xs font-semibold text-foreground uppercase tracking-wide truncate">
                    {layer.title}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-sans leading-relaxed break-words">
                  {layer.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
