import type { JSX } from "react";
import Link from "next/link";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { cn } from "@/lib/utils";

interface SiteBackBarProps {
  href: string;
  label: string;
  className?: string;
}

/**
 * Consistent back-navigation bar for detail routes, providing top clearance
 * beneath the floating Navbar pill and triggering `nav-back` View Transitions.
 */
export function SiteBackBar({
  href,
  label,
  className,
}: SiteBackBarProps): JSX.Element {
  return (
    <div className={cn("relative z-10 pt-24 sm:pt-28", className)}>
      <Link
        href={href}
        transitionTypes={["nav-back"]}
        data-cursor="link"
        data-sound="tap"
        className="group inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/75 px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
      >
        <AnimatedGlyph
          name="arrow"
          className="h-3.5 w-3.5 rotate-180 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none"
        />
        <span>{label}</span>
      </Link>
    </div>
  );
}
