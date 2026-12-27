"use client";

import { useEffect, useId, useRef, useState, type JSX } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

import { CommandPalette } from "@/components/layout/CommandPalette";
import { AnimatedGlyph, type GlyphName } from "@/components/ui/AnimatedGlyph";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  glyph: GlyphName;
  isActive: (pathname: string) => boolean;
}

const SECONDARY_NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/#selected-work",
    label: "Work",
    glyph: "work",
    isActive: (pathname) => pathname.startsWith("/work"),
  },
  {
    href: "/credentials",
    label: "Credentials",
    glyph: "credentials",
    isActive: (pathname) =>
      pathname === "/credentials" || pathname.startsWith("/credentials/"),
  },
  {
    href: "/engineering-notes",
    label: "Notes",
    glyph: "notes",
    isActive: (pathname) =>
      pathname === "/engineering-notes" ||
      pathname.startsWith("/engineering-notes/"),
  },
];

function getTransitionTypes(href: string, pathname: string): string[] {
  if (href === "/" || href === "/#selected-work") {
    return pathname === "/" ? ["nav-forward"] : ["nav-back"];
  }
  if (href === "/credentials" && pathname.startsWith("/credentials/")) {
    return ["nav-back"];
  }
  if (
    href === "/engineering-notes" &&
    pathname.startsWith("/engineering-notes/")
  ) {
    return ["nav-back"];
  }
  return ["nav-forward"];
}

/**
 * Centered floating pill navigation bar on `md+` and compact left-aligned pill
 * with expandable drawer on `<md` so the top-right corner stays reserved for
 * `UtilityControls`.
 */
export function Navbar(): JSX.Element {
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);
  const navContainerRef = useRef<HTMLElement | null>(null);
  const drawerId = useId();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [mobileOpen]);

  const isHomeActive = pathname === "/";

  return (
    <header
      ref={navContainerRef}
      className="fixed top-4 left-4 z-40 md:left-1/2 md:-translate-x-1/2"
    >
      <nav
        aria-label="Primary Navigation"
        className="relative flex items-center gap-1 rounded-full border border-border/80 bg-card/85 px-2 py-1.5 shadow-lg backdrop-blur-xl"
      >
        {/* Home / Brand Pill */}
        <Link
          href="/"
          transitionTypes={getTransitionTypes("/", pathname)}
          aria-current={isHomeActive ? "page" : undefined}
          data-cursor="link"
          data-sound="tap"
          onClick={() => setMobileOpen(false)}
          className={cn(
            "group relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3",
            isHomeActive
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {isHomeActive && (
            <motion.span
              layoutId="nav-pill"
              aria-hidden="true"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-full border border-primary/45 bg-primary/15 shadow-sm"
            />
          )}
          <Image
            src="/images/logo.svg"
            alt=""
            width={18}
            height={18}
            priority
            className="relative z-10 h-4 w-4 shrink-0 object-contain invert dark:invert-0"
          />
          <span className="relative z-10 max-md:sr-only">Home</span>
        </Link>

        {/* Secondary Routes: inline on md+, drawer dropdown on <md */}
        <div
          id={drawerId}
          className={cn(
            mobileOpen
              ? "absolute left-0 top-full mt-2 flex w-56 flex-col gap-1 rounded-2xl border border-border/80 bg-card/95 p-2 shadow-xl backdrop-blur-xl md:static md:mt-0 md:w-auto md:flex-row md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none"
              : "hidden md:flex md:items-center md:gap-1",
          )}
        >
          {SECONDARY_NAV_ITEMS.map((item) => {
            const active = item.isActive(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                transitionTypes={getTransitionTypes(item.href, pathname)}
                aria-current={active ? "page" : undefined}
                data-cursor="link"
                data-sound="tap"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "group relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-primary/45 bg-primary/15 shadow-sm"
                  />
                )}
                <AnimatedGlyph
                  name={item.glyph}
                  className={cn(
                    "relative z-10 h-3.5 w-3.5",
                    active
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground",
                  )}
                />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Command Palette trigger (styled via direct child button selector) */}
        <div className="relative z-10 flex items-center pl-0.5 [&>button]:rounded-full [&>button]:border-border/80 [&>button]:bg-muted/60 [&>button]:text-foreground/85 [&>button:hover]:border-primary/50 [&>button:hover]:text-foreground [&>button>span]:text-foreground/85 [&>button>kbd]:border-border/80 [&>button>kbd]:bg-background/80 [&>button>kbd]:text-muted-foreground [&>button>svg]:text-muted-foreground">
          <CommandPalette />
        </div>

        {/* Mobile menu drawer toggle (<md only) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileOpen}
          aria-controls={drawerId}
          data-cursor="button"
          data-sound={mobileOpen ? "close" : "open"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-muted/60 text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          {mobileOpen ? (
            <AnimatedGlyph name="x" className="h-3.5 w-3.5" />
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </nav>
    </header>
  );
}
