import Link from "next/link";
import { useId, type JSX, type ReactNode } from "react";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { cn } from "@/lib/utils";

export interface LinkPreviewProps {
  href: string;
  children: ReactNode;
  title: string;
  subtitle?: string;
  meta?: string;
  external?: boolean;
  transitionTypes?: string[];
  className?: string;
}

/**
 * Interactive link paired with an SVG-filtered (`#social-gooey`) floating
 * metadata card revealed on hover/focus without affecting layout flow.
 */
export function LinkPreview({
  href,
  children,
  title,
  subtitle,
  meta,
  external = true,
  transitionTypes,
  className,
}: LinkPreviewProps): JSX.Element {
  const cardId = useId();
  const isMailto = href.startsWith("mailto:");
  const linkClassName = cn(
    "inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 transition-colors duration-200 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
    className,
  );

  const linkElement = external ? (
    <a
      href={href}
      target={isMailto ? undefined : "_blank"}
      rel={isMailto ? undefined : "noopener noreferrer"}
      aria-describedby={cardId}
      data-cursor="external"
      data-sound="tap"
      className={linkClassName}
    >
      {children}
    </a>
  ) : (
    <Link
      href={href}
      transitionTypes={transitionTypes}
      aria-describedby={cardId}
      data-cursor="link"
      data-sound="tap"
      className={linkClassName}
    >
      {children}
    </Link>
  );

  return (
    <span className="group/preview relative inline-flex items-center">
      {linkElement}
      <span
        id={cardId}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-3 w-56 -translate-x-1/2 translate-y-1.5 scale-95 px-3.5 py-2.5 text-left opacity-0 transition-all duration-200 ease-out group-hover/preview:translate-y-0 group-hover/preview:scale-100 group-hover/preview:opacity-100 group-focus-within/preview:translate-y-0 group-focus-within/preview:scale-100 group-focus-within/preview:opacity-100 motion-reduce:transition-none"
      >
        {/* Gooey backdrop plate + stem droplet isolated from crisp foreground text */}
        <span
          aria-hidden="true"
          style={{ filter: "url(#social-gooey)" }}
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <span className="block h-full w-full rounded-2xl border border-border/80 bg-popover/95 shadow-xl" />
          <span className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-popover/95" />
        </span>

        <span className="relative z-10 flex flex-col gap-1">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-popover-foreground">
              {title}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              {meta ? (
                <span className="rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] leading-none text-primary">
                  {meta}
                </span>
              ) : null}
              <AnimatedGlyph
                name={external ? "arrow-up-right" : "arrow"}
                className="h-3 w-3 text-secondary"
              />
            </span>
          </span>

          {subtitle ? (
            <span className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">
              {subtitle}
            </span>
          ) : null}

          <span
            aria-hidden="true"
            className="mt-0.5 block h-px w-full bg-gradient-to-r from-primary/65 via-secondary/50 to-transparent"
          />
        </span>
      </span>
    </span>
  );
}
