"use client";

import { useEffect, useMemo, useRef, useState, type JSX } from "react";

import { Signature } from "@/components/layout/Signature";
import { SpideyStatusPill } from "@/components/layout/SpideyStatusPill";
import { AnimatedGlyph, type GlyphName } from "@/components/ui/AnimatedGlyph";
import { GooeyTooltip } from "@/components/ui/GooeyTooltip";
import { selfData } from "@/config/profile";
import { buildContactSocialLinks } from "@/features/contact/config";
import { SpiderWebCanvas } from "@/features/portfolio/gl/SpiderWebCanvas";
import { cn } from "@/lib/utils";

interface FooterSocialItem {
  key: string;
  label: string;
  href: string;
  glyph: GlyphName;
}

const FOOTER_SOCIAL_META: Record<
  string,
  { label: string; glyph: GlyphName } | undefined
> = {
  twitter: { label: "X", glyph: "x" },
  linkedin: { label: "LinkedIn", glyph: "linkedin" },
  github: { label: "GitHub", glyph: "github" },
  instagram: { label: "Instagram", glyph: "instagram" },
};

const FOOTER_SOCIAL_ORDER = ["twitter", "linkedin", "github", "instagram"];

/**
 * Global site footer rendering the interactive WebGL2 `SpiderWebCanvas` backdrop,
 * calligraphic `Signature`, `GooeyTooltip` social & email copy controls, and
 * floating `SpideyStatusPill`.
 */
export function Footer(): JSX.Element {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const socialItems = useMemo<FooterSocialItem[]>(() => {
    const allLinks = buildContactSocialLinks(selfData.socials_username);
    const byKey = new Map(allLinks.map((item) => [item.key, item]));

    return FOOTER_SOCIAL_ORDER.flatMap((key) => {
      const link = byKey.get(key as (typeof allLinks)[number]["key"]);
      const meta = FOOTER_SOCIAL_META[key];
      if (!link || !meta) {
        return [];
      }
      return [
        {
          key: link.key,
          label: meta.label,
          href: link.href,
          glyph: meta.glyph,
        },
      ];
    });
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(selfData.email);
        setCopied(true);
        if (copyTimerRef.current !== null && typeof window !== "undefined") {
          window.clearTimeout(copyTimerRef.current);
        }
        if (typeof window !== "undefined") {
          copyTimerRef.current = window.setTimeout(() => {
            setCopied(false);
            copyTimerRef.current = null;
          }, 1800);
        }
      }
    } catch {
      // Clipboard API may be denied in restricted browser contexts.
    }
  };

  return (
    <footer className="relative overflow-hidden border-t border-border/70 bg-background/50">
      <SpiderWebCanvas />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 pt-16 pb-20 text-center sm:px-6 sm:pt-20 sm:pb-24">
        <Signature />

        <nav
          aria-label="Social and contact links"
          className="flex flex-wrap items-center justify-center gap-2.5"
        >
          <GooeyTooltip
            label={copied ? "Copied!" : `Copy ${selfData.email}`}
            side="top"
          >
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={copied ? "Email copied" : "Copy email"}
              data-cursor="button"
              data-sound="tap"
              className={cn(
                "group inline-flex h-10 w-10 items-center justify-center rounded-full border bg-card/85 shadow-sm backdrop-blur-md transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                copied
                  ? "border-primary/70 text-primary"
                  : "border-border/80 text-foreground/85 hover:border-primary/60 hover:text-primary",
              )}
            >
              <AnimatedGlyph
                name={copied ? "check" : "copy"}
                className="h-4 w-4"
                grain
              />
            </button>
          </GooeyTooltip>

          {socialItems.map((item) => (
            <GooeyTooltip key={item.key} label={item.label} side="top">
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                data-cursor="external"
                data-sound="tap"
                className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/80 bg-card/85 text-foreground/85 shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <AnimatedGlyph name={item.glyph} className="h-4 w-4" grain />
              </a>
            </GooeyTooltip>
          ))}
        </nav>

        <div className="space-y-1 font-mono text-xs text-muted-foreground">
          <p>
            Designed &amp; engineered by{" "}
            <span className="font-medium text-foreground">{selfData.name}</span>
          </p>
          <p className="text-[11px] text-muted-foreground/75">
            © {currentYear} {selfData.name}. All rights reserved.
          </p>
        </div>
      </div>

      <SpideyStatusPill />
    </footer>
  );
}
