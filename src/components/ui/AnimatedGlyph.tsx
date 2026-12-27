import type { JSX, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type GlyphName =
  | "home"
  | "work"
  | "credentials"
  | "notes"
  | "search"
  | "arrow"
  | "arrow-up-right"
  | "copy"
  | "check"
  | "share"
  | "spider"
  | "x"
  | "linkedin"
  | "github"
  | "instagram";

interface AnimatedGlyphProps {
  name: GlyphName;
  className?: string;
  grain?: boolean;
}

const GLYPH_PATHS: Record<GlyphName, ReactNode> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
    </>
  ),
  work: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 12h18" />
    </>
  ),
  credentials: (
    <>
      <path d="M12 2.5 19.5 6v5.8c0 4.6-3.1 8.6-7.5 9.7-4.4-1.1-7.5-5.1-7.5-9.7V6L12 2.5Z" />
      <path d="m9.2 12.2 2 2 3.8-4.2" />
    </>
  ),
  notes: (
    <>
      <path d="M6 3.5h9l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
      <path d="M15 3.5v4h4" />
      <path d="M8.5 12h7M8.5 15.5h5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  arrow: (
    <>
      <path d="M4.5 12h15" />
      <path d="m13.5 6 6 6-6 6" />
    </>
  ),
  "arrow-up-right": (
    <>
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5 10-11" />,
  share: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
    </>
  ),
  spider: (
    <>
      <path d="M12 6.5 14.2 9.5 12 16l-2.2-6.5L12 6.5Z" />
      <path d="M10.4 9.2 6.2 5.5 4 7.5M13.6 9.2l4.2-3.7 2.2 2" />
      <path d="M9.8 11 4.5 10.5 3 13M14.2 11l5.3-.5 1.5 2.5" />
      <path d="M10.2 13.2 5.5 16l-1 3M13.8 13.2l4.7 2.8 1 3" />
      <path d="M11 15 8.5 19.5M13 15l2.5 4.5" />
    </>
  ),
  x: (
    <>
      <path d="M4.5 4.5 19.5 19.5" />
      <path d="M19.5 4.5 4.5 19.5" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3.5" />
      <path d="M8 10.5v6M8 7.5v.1" />
      <path d="M12 16.5v-6m0 2.2a2.4 2.4 0 0 1 4.5 1.1v2.7" />
    </>
  ),
  github: (
    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17" cy="7" r="0.7" />
    </>
  ),
};

/**
 * Crisp 24x24 stroke-based icon primitive supporting hover micro-motion and
 * optional `#icon-grain` comic halftone texture.
 */
export function AnimatedGlyph({
  name,
  className,
  grain = false,
}: AnimatedGlyphProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      filter={grain ? "url(#icon-grain)" : undefined}
      className={cn(
        "glyph inline-block h-4 w-4 shrink-0 transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transition-none",
        className,
      )}
    >
      {GLYPH_PATHS[name]}
    </svg>
  );
}
