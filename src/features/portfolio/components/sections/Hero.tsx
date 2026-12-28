"use client";

import Link from "next/link";
import { Fragment, type CSSProperties, type JSX } from "react";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { Button } from "@/components/ui/button";
import { mono, quentine } from "@/config/fonts";
import { selfData } from "@/config/profile";

function renderWordRise(text: string, startIndex: number = 0): JSX.Element[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.map((word, index) => {
    const globalIndex = startIndex + index;
    return (
      <Fragment key={`${word}-${globalIndex}`}>
        {index > 0 ? " " : null}
        <span
          className="word-rise"
          style={
            {
              "--word-delay": `${globalIndex * 16}ms`,
              "--word-index": globalIndex,
            } as CSSProperties
          }
        >
          {word}
        </span>
      </Fragment>
    );
  });
}

export const Hero = (): JSX.Element => {
  const headlineWords = selfData.name.trim().split(/\s+/).filter(Boolean);
  const tagline = `${selfData.roles[0]} — ${selfData.current_location.city}, ${selfData.current_location.country}`;

  return (
    <section
      aria-label="Introduction to Tushar Kanti Dey"
      className="relative flex min-h-screen items-center justify-start overflow-hidden px-4 py-24 sm:px-6 lg:px-8"
    >
      {/* Radial Spider-Verse crimson/cobalt web-grid highlight */}
      <div
        aria-hidden="true"
        data-testid="hero-web-grid"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden [mask-image:radial-gradient(ellipse_at_60%_42%,black_18%,transparent_74%)]"
      >
        <div className="hero-glow" />
        <svg
          viewBox="0 0 800 600"
          fill="none"
          className="h-full w-full opacity-35 dark:opacity-45"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="hero-web-accent" cx="62%" cy="42%" r="55%">
              <stop
                offset="0%"
                stopColor="hsl(var(--primary))"
                stopOpacity="0.45"
              />
              <stop
                offset="48%"
                stopColor="hsl(var(--secondary))"
                stopOpacity="0.28"
              />
              <stop
                offset="100%"
                stopColor="hsl(var(--border))"
                stopOpacity="0.06"
              />
            </radialGradient>
          </defs>
          <g stroke="url(#hero-web-accent)" strokeWidth="1">
            <circle cx="500" cy="250" r="85" />
            <circle cx="500" cy="250" r="165" />
            <circle cx="500" cy="250" r="255" />
            <circle cx="500" cy="250" r="355" />
            <line x1="500" y1="250" x2="500" y2="-160" />
            <line x1="500" y1="250" x2="860" y2="40" />
            <line x1="500" y1="250" x2="900" y2="250" />
            <line x1="500" y1="250" x2="860" y2="460" />
            <line x1="500" y1="250" x2="500" y2="660" />
            <line x1="500" y1="250" x2="140" y2="460" />
            <line x1="500" y1="250" x2="80" y2="250" />
            <line x1="500" y1="250" x2="140" y2="40" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-full sm:max-w-7xl">
        <div className="max-w-4xl space-y-8">
          <div className="space-y-5">
            <div className="rise inline-flex items-center gap-2.5 rounded-full border border-border/80 bg-card/80 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.75)]"
              />
              <span
                className={`${mono.className} text-[11px] uppercase tracking-[0.2em] text-muted-foreground sm:text-xs`}
              >
                Systems <span className="text-primary">•</span> Infrastructure{" "}
                <span className="text-secondary">•</span> Product
              </span>
            </div>

            <p className="sr-only">
              Tushar Kanti Dey — Full-Stack Developer and DevOps Engineer based
              in {selfData.current_location.city},{" "}
              {selfData.current_location.country}
            </p>

            <h1
              className={`${quentine.className} break-words text-4xl font-bold leading-[0.95] text-primary drop-shadow-[0_2px_18px_hsl(var(--primary)/0.22)] sm:text-5xl md:text-7xl lg:text-8xl`}
            >
              {renderWordRise(selfData.name, 0)}
            </h1>

            <p
              className={`${mono.className} text-sm tracking-wide text-secondary sm:text-base md:text-lg`}
            >
              {renderWordRise(tagline, headlineWords.length)}
            </p>

            <div
              aria-hidden="true"
              className="rise h-px w-28 bg-gradient-to-r from-primary via-secondary to-transparent"
              style={{ "--rise-delay": "90ms" } as CSSProperties}
            />

            <p
              className="rise max-w-2xl text-balance text-sm leading-relaxed text-foreground/85 sm:text-base md:text-lg"
              style={{ "--rise-delay": "140ms" } as CSSProperties}
            >
              {selfData.bio}
            </p>
          </div>

          <div
            className="rise flex flex-wrap items-center gap-3 sm:gap-4"
            style={{ "--rise-delay": "200ms" } as CSSProperties}
          >
            <Button asChild size="lg" variant="default" data-cursor="button">
              <Link
                href="/resume"
                transitionTypes={["nav-forward"]}
                data-sound="tap"
              >
                <span>View Resume</span>
                <AnimatedGlyph name="arrow" className="h-4 w-4" />
              </Link>
            </Button>

            <Button asChild size="lg" variant="hero" data-cursor="button">
              <Link
                href="/#selected-work"
                transitionTypes={["nav-forward"]}
                data-sound="tap"
              >
                <span>Selected Work</span>
                <AnimatedGlyph name="work" className="h-4 w-4 text-secondary" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
