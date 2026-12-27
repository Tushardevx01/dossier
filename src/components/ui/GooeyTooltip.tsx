import { useId, type JSX, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface GooeyTooltipProps {
  label: string;
  children: ReactNode;
  side?: "top" | "bottom";
  className?: string;
}

/**
 * Accessible hover/focus tooltip whose backdrop bubble and stem dot merge
 * smoothly via the global `#tip-goo` SVG filter.
 */
export function GooeyTooltip({
  label,
  children,
  side = "top",
  className,
}: GooeyTooltipProps): JSX.Element {
  const tooltipId = useId();
  const isTop = side === "top";

  return (
    <span
      className={cn("group relative inline-flex items-center", className)}
      aria-describedby={tooltipId}
    >
      {children}
      <span
        id={tooltipId}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 text-[11px] font-mono font-medium tracking-tight text-popover-foreground opacity-0 transition-all duration-200 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-within:scale-100 group-focus-within:opacity-100 motion-reduce:transition-none",
          isTop
            ? "bottom-full mb-2 origin-bottom scale-95 group-hover:-translate-y-0.5 group-focus-within:-translate-y-0.5"
            : "top-full mt-2 origin-top scale-95 group-hover:translate-y-0.5 group-focus-within:translate-y-0.5",
        )}
      >
        {/* Gooey background shape layer isolated from crisp foreground label */}
        <span
          aria-hidden="true"
          style={{ filter: "url(#tip-goo)" }}
          className="absolute inset-0 -z-10 flex items-center justify-center"
        >
          <span className="h-full w-full rounded-full bg-popover/95 shadow-md ring-1 ring-border/70" />
          <span
            className={cn(
              "absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-popover/95",
              isTop ? "-bottom-1" : "-top-1",
            )}
          />
        </span>
        <span className="relative z-10">{label}</span>
      </span>
    </span>
  );
}
