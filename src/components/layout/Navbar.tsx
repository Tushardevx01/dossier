"use client";

import { useEffect, useId, useRef, useState, type JSX } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";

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
 * Centered floating pill navigation bar on `lg+` and compact left-aligned pill
 * with expandable drawer below `lg` (`<1024px`) so `UtilityControls` at the
 * top-right never collides on tablet widths and `CommandPalette`'s fixed modal
 * never inherits a transformed or blurred ancestor containing block.
 */
export function Navbar(): JSX.Element {
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const navContainerRef = useRef<HTMLElement | null>(null);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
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
        event.preventDefault();
        setMobileOpen(false);
        toggleButtonRef.current?.focus();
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
  const pillTransition = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 32 };

  return (
    <header
      ref={navContainerRef}
      className="pointer-events-none fixed inset-x-4 top-4 z-[55] flex justify-start lg:justify-center"
    >
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto relative flex items-center gap-1 rounded-full px-2 py-1.5 shadow-lg"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-full border border-border/80 bg-card/85 backdrop-blur-xl"
        />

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
              transition={pillTransition}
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
          <span className="relative z-10 max-lg:sr-only">Home</span>
        </Link>

        {/* Secondary Routes: inline on lg+, drawer dropdown below lg */}
        <div
          id={drawerId}
          className={cn(
            mobileOpen
              ? "absolute left-0 top-full mt-2 flex w-56 flex-col gap-1 rounded-2xl border border-border/80 bg-card/95 p-2 shadow-xl backdrop-blur-xl lg:static lg:mt-0 lg:w-auto lg:flex-row lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none"
              : "hidden lg:flex lg:items-center lg:gap-1",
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
                    transition={pillTransition}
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

        {/* Command Palette trigger (no transform/blur/z-index wrapper so fixed modal escapes to viewport) */}
        <div className="flex items-center pl-0.5 [&>button]:relative [&>button]:rounded-full [&>button]:border-border/80 [&>button]:bg-muted/60 [&>button]:text-foreground/85 [&>button:hover]:border-primary/50 [&>button:hover]:text-foreground [&>button>span]:text-foreground/85 [&>button>kbd]:border-border/80 [&>button>kbd]:bg-background/80 [&>button>kbd]:text-muted-foreground [&>button>svg]:text-muted-foreground">
          <CommandPalette />
        </div>

        {/* Mobile/tablet menu drawer toggle (below lg only) */}
        <button
          ref={toggleButtonRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileOpen}
          aria-controls={drawerId}
          data-cursor="button"
          data-sound={mobileOpen ? "close" : "open"}
          className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-muted/60 text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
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
