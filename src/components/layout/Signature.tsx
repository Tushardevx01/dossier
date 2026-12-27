"use client";

import { useEffect, useRef, useState, type JSX } from "react";

import { cn } from "@/lib/utils";

interface SignatureProps {
  className?: string;
}

interface SignatureStroke {
  id: string;
  d: string;
  delayMs: number;
  durationMs: number;
  accent?: boolean;
  strokeWidth?: number;
}

const SIGNATURE_STROKES: readonly SignatureStroke[] = [
  // "T" vertical stem
  {
    id: "t-stem",
    d: "M 28 16 C 24 31 22 44 18 53 C 16 57 22 56 26 51",
    delayMs: 0,
    durationMs: 420,
    strokeWidth: 2.1,
  },
  // "T" crossbar flowing into "ushar"
  {
    id: "tushar-body",
    d: "M 10 20 C 24 14 40 13 52 15 M 33 44 C 35 49 40 50 44 43 C 46 49 51 49 55 43 C 58 38 63 39 61 45 C 59 50 66 50 69 44 C 71 32 74 18 76 14 C 74 28 72 41 71 49 C 74 41 80 39 83 44 C 85 49 91 49 95 43 C 99 39 103 41 100 47 C 98 50 103 50 107 44 C 110 38 114 39 115 44 C 116 49 121 48 125 43",
    delayMs: 160,
    durationMs: 760,
    strokeWidth: 1.85,
  },
  // "K" stem + arms flowing into "anti"
  {
    id: "kanti-body",
    d: "M 142 15 C 140 28 138 41 136 52 M 158 18 C 150 26 143 33 139 36 C 146 39 152 46 158 50 C 162 52 166 47 169 42 C 172 37 176 41 174 47 C 173 50 178 49 182 43 C 185 38 189 40 190 46 C 192 49 196 48 199 42 C 202 31 204 20 206 16 C 204 28 202 41 204 48 C 207 51 212 48 216 42 C 218 46 222 49 226 44",
    delayMs: 360,
    durationMs: 720,
    strokeWidth: 1.85,
  },
  // "t" crossbar & "i" dot
  {
    id: "kanti-marks",
    d: "M 197 26 L 213 25 M 218 32 L 219 31",
    delayMs: 560,
    durationMs: 260,
    strokeWidth: 1.8,
  },
  // "D" + "ey" + tail swash
  {
    id: "dey-body",
    d: "M 244 16 C 242 30 240 42 239 51 M 242 18 C 258 12 272 22 268 38 C 264 51 248 54 236 49 C 248 47 264 46 274 43 C 280 41 282 37 277 37 C 272 38 272 47 280 48 C 286 48 290 42 293 38 C 294 44 298 48 303 42 C 306 38 308 42 305 53 C 302 62 292 65 296 58 C 302 49 322 47 344 45",
    delayMs: 580,
    durationMs: 760,
    strokeWidth: 1.9,
  },
  // Spider-Crimson underline flourish
  {
    id: "flourish",
    d: "M 36 60 C 122 56 238 54 340 51",
    delayMs: 820,
    durationMs: 520,
    accent: true,
    strokeWidth: 1.6,
  },
];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Animated calligraphic SVG stroke-draw signature spelling "Tushar Kanti Dey".
 * Reveals smoothly via `.rise` / `.is-in` or local `IntersectionObserver`.
 */
export function Signature({ className }: SignatureProps): JSX.Element {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [drawn, setDrawn] = useState<boolean>(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) {
      return undefined;
    }

    const reveal = () => {
      svg.classList.add("is-in");
      setDrawn(true);
    };

    if (
      prefersReducedMotion() ||
      svg.classList.contains("is-in") ||
      typeof IntersectionObserver !== "function"
    ) {
      reveal();
      return undefined;
    }

    let mutationObserver: MutationObserver | null = null;
    if (typeof MutationObserver === "function") {
      mutationObserver = new MutationObserver(() => {
        if (svg.classList.contains("is-in")) {
          setDrawn(true);
          mutationObserver?.disconnect();
        }
      });
      mutationObserver.observe(svg, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            intersectionObserver.disconnect();
            mutationObserver?.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 },
    );

    intersectionObserver.observe(svg);

    return () => {
      intersectionObserver.disconnect();
      mutationObserver?.disconnect();
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 360 72"
      role="img"
      aria-label="Tushar Kanti Dey signature"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "rise inline-block h-12 w-auto select-none text-foreground/85 sm:h-14",
        className,
      )}
    >
      {SIGNATURE_STROKES.map((stroke) => (
        <path
          key={stroke.id}
          d={stroke.d}
          pathLength={100}
          stroke={stroke.accent ? "hsl(var(--primary))" : "currentColor"}
          strokeOpacity={stroke.accent ? 0.85 : 1}
          strokeWidth={stroke.strokeWidth ?? 1.85}
          strokeDasharray={100}
          strokeDashoffset={drawn ? 0 : 100}
          style={{
            transitionDelay: `${stroke.delayMs}ms`,
            transitionDuration: `${stroke.durationMs}ms`,
          }}
          className="transition-[stroke-dashoffset] ease-out motion-reduce:transition-none"
        />
      ))}
    </svg>
  );
}
