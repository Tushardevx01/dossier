"use client";

import { useEffect, useRef, useState, type JSX } from "react";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import {
  FULLSCREEN_QUAD_VERTEX_SHADER,
  type QuadProgramResources,
  createQuadProgram,
  getWebGL2Context,
  subscribeThemeLight,
} from "@/features/portfolio/gl/webgl";
import { readStoredTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type CursorVariant =
  "dot" | "button" | "link" | "external" | "zoom" | "close" | "text";

interface CursorMetrics {
  width: number;
  height: number;
}

const VALID_VARIANTS = new Set<CursorVariant>([
  "dot",
  "button",
  "link",
  "external",
  "zoom",
  "close",
  "text",
]);

const CURSOR_METRICS: Record<CursorVariant, CursorMetrics> = {
  dot: { width: 22, height: 22 },
  button: { width: 40, height: 40 },
  link: { width: 48, height: 48 },
  external: { width: 48, height: 48 },
  zoom: { width: 52, height: 52 },
  close: { width: 52, height: 52 },
  text: { width: 2.5, height: 22 },
};

const TEXT_INPUT_SELECTOR =
  'input[type="text"], input[type="email"], input[type="search"], input[type="url"], input[type="password"], input[type="tel"], input:not([type]), textarea, [contenteditable="true"]';

const OPEN_MODAL_SELECTOR =
  'dialog[open], [role="dialog"][aria-modal="true"]:not([aria-hidden="true"])';

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const TOUCH_COOLDOWN_MS = 500;
const RIM_CANVAS_PX = 64;

const CURSOR_RIM_FRAGMENT_SHADER = `#version 300 es
precision mediump float;

in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform vec2 u_velocity;
uniform float u_speed;
uniform float u_pressed;
uniform float u_light;

void main() {
  vec2 p = v_uv * 2.0 - 1.0;
  float r = length(p);
  float ring = smoothstep(0.96, 0.84, r) * smoothstep(0.62, 0.82, r);

  float dirLen = length(u_velocity);
  vec2 dir = dirLen > 0.001 ? u_velocity / dirLen : vec2(0.707, -0.707);
  float directional = pow(max(0.0, dot(normalize(p + 1e-4), dir)), 3.0);
  float opposite = pow(max(0.0, dot(normalize(p + 1e-4), -dir)), 3.0);

  float speedBoost = clamp(u_speed / 900.0, 0.0, 1.0);
  float shimmer = 0.55 + 0.45 * sin(u_time * 3.0);

  vec3 crimson = mix(vec3(0.93, 0.12, 0.28), vec3(0.84, 0.10, 0.24), u_light);
  vec3 cyan = mix(vec3(0.14, 0.84, 0.98), vec3(0.14, 0.45, 0.90), u_light);
  vec3 color = crimson * (0.45 + directional * (0.45 + 0.4 * speedBoost))
             + cyan * (opposite * (0.35 + 0.5 * speedBoost))
             + vec3(1.0) * (0.16 * shimmer + 0.22 * u_pressed);

  float alpha = ring * (0.28 + 0.42 * speedBoost + 0.25 * u_pressed);
  outColor = vec4(color * alpha, alpha);
}
`;

function isFinePointerDesktop(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  const hasFinePointer = window.matchMedia(FINE_POINTER_QUERY).matches;
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  return hasFinePointer && !reducedMotion;
}

function subscribeMediaQuery(query: string, onChange: () => void): () => void {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return () => {};
  }

  const mediaQuery = window.matchMedia(query);
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", onChange);
    return () => {
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", onChange);
      }
    };
  }
  if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(onChange);
    return () => {
      if (typeof mediaQuery.removeListener === "function") {
        mediaQuery.removeListener(onChange);
      }
    };
  }
  return () => {};
}

function hasOpenModal(): boolean {
  if (typeof document === "undefined") {
    return false;
  }
  return document.querySelector(OPEN_MODAL_SELECTOR) !== null;
}

function resolveCursorVariant(event: PointerEvent): CursorVariant {
  let target: Element | null = null;
  if (event.target && typeof (event.target as Element).closest === "function") {
    target = event.target as Element;
  } else if (
    typeof document !== "undefined" &&
    typeof document.elementFromPoint === "function"
  ) {
    target = document.elementFromPoint(event.clientX, event.clientY);
  }

  if (!target) {
    return "dot";
  }

  const explicitTarget = target.closest("[data-cursor]");
  if (explicitTarget) {
    const raw = explicitTarget.getAttribute("data-cursor") as CursorVariant;
    if (VALID_VARIANTS.has(raw)) {
      return raw;
    }
  }

  if (target.closest(TEXT_INPUT_SELECTOR)) {
    return "text";
  }

  const anchor = target.closest("a[href]");
  if (anchor) {
    const isBlank = anchor.getAttribute("target") === "_blank";
    const rel = anchor.getAttribute("rel") ?? "";
    const href = anchor.getAttribute("href") ?? "";
    if (
      isBlank ||
      /\bexternal\b/i.test(rel) ||
      (/^https?:\/\//i.test(href) &&
        typeof window !== "undefined" &&
        !href.startsWith(window.location.origin))
    ) {
      return "external";
    }
    return "link";
  }

  if (target.closest('button, [role="button"], summary')) {
    return "button";
  }

  return "dot";
}

/**
 * Desktop-only `(hover: hover) and (pointer: fine)` refractive reticle cursor
 * combining CSS backdrop blur, SVG `#site-cursor-lens` displacement, optional
 * WebGL2 specular rim highlight, velocity squash-and-stretch, and `[data-cursor]`
 * target morphing. Suspends cleanly on coarse pointers, touch input,
 * `prefers-reduced-motion: reduce`, and open modal dialogs.
 */
export function SpiderCursor(): JSX.Element | null {
  const [eligible, setEligible] = useState<boolean>(false);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [touchSuspended, setTouchSuspended] = useState<boolean>(false);
  const [pointerVisible, setPointerVisible] = useState<boolean>(false);
  const [variant, setVariant] = useState<CursorVariant>("dot");

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const squashRef = useRef<HTMLDivElement | null>(null);
  const rimCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const variantRef = useRef<CursorVariant>("dot");
  variantRef.current = variant;

  const lastTouchAtRef = useRef<number>(0);

  // Track pointer media capabilities, reduced motion, and active modal dialogs.
  useEffect(() => {
    const syncEligibility = () => {
      setEligible(isFinePointerDesktop());
    };
    syncEligibility();
    setModalOpen(hasOpenModal());

    const unsubFine = subscribeMediaQuery(FINE_POINTER_QUERY, syncEligibility);
    const unsubReduced = subscribeMediaQuery(
      REDUCED_MOTION_QUERY,
      syncEligibility,
    );

    let observer: MutationObserver | null = null;
    if (
      typeof MutationObserver === "function" &&
      typeof document !== "undefined"
    ) {
      const root = document.body ?? document.documentElement;
      if (root) {
        observer = new MutationObserver(() => {
          setModalOpen(hasOpenModal());
        });
        observer.observe(root, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["open", "role", "aria-modal", "aria-hidden"],
        });
      }
    }

    return () => {
      unsubFine();
      unsubReduced();
      observer?.disconnect();
    };
  }, []);

  // Suspend on touch interactions.
  useEffect(() => {
    if (!eligible || typeof window === "undefined") {
      return undefined;
    }

    const handleTouchStart = () => {
      lastTouchAtRef.current =
        typeof performance !== "undefined" ? performance.now() : Date.now();
      setTouchSuspended(true);
      setPointerVisible(false);
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
    };
  }, [eligible]);

  const active = eligible && !modalOpen && !touchSuspended;

  // Reset visibility when suspended so resuming waits cleanly for next pointermove.
  useEffect(() => {
    if (!active) {
      setPointerVisible(false);
    }
  }, [active]);

  // Drive pointer tracking, squash-and-stretch RAF loop, and optional WebGL2 rim.
  useEffect(() => {
    if (!active || typeof window === "undefined") {
      return undefined;
    }

    let disposed = false;
    let rafId: number | null = null;
    let lightValue = readStoredTheme() === "light" ? 1 : 0;

    const motion = {
      initialized: false,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      vx: 0,
      vy: 0,
      pressed: 0,
      pressedTarget: 0,
      lastTime: 0,
      elapsed: 0,
    };

    let rimResources: {
      gl: WebGL2RenderingContext;
      quad: QuadProgramResources;
    } | null = null;

    const rimCanvas = rimCanvasRef.current;
    if (rimCanvas) {
      const gl = getWebGL2Context(rimCanvas);
      if (gl) {
        const quad = createQuadProgram(
          gl,
          FULLSCREEN_QUAD_VERTEX_SHADER,
          CURSOR_RIM_FRAGMENT_SHADER,
        );
        if (quad) {
          rimResources = { gl, quad };
        }
      }
    }

    const unsubTheme = subscribeThemeLight((isLight) => {
      lightValue = isLight ? 1 : 0;
    });

    const cancelLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      motion.lastTime = 0;
    };

    const applyTransforms = (
      speed: number,
      vx: number,
      vy: number,
      pressed: number,
    ) => {
      const cursorEl = cursorRef.current;
      if (cursorEl) {
        cursorEl.style.transform = `translate3d(${motion.x.toFixed(2)}px, ${motion.y.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }

      const squashEl = squashRef.current;
      if (squashEl) {
        const isText = variantRef.current === "text";
        const stretch = isText ? 0 : Math.min(speed * 0.00028, 0.24);
        const pressScale = 1 - pressed * 0.12;
        const sx = (1 + stretch) * pressScale;
        const sy = (1 / (1 + stretch * 0.6)) * pressScale;
        const angle =
          !isText && speed > 12 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0;

        squashEl.style.transform = `rotate(${angle.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }

      if (rimResources && variantRef.current !== "text") {
        const { gl, quad } = rimResources;
        gl.useProgram(quad.program);
        const uTime = quad.getUniform("u_time");
        if (uTime) gl.uniform1f(uTime, motion.elapsed);
        const uVel = quad.getUniform("u_velocity");
        if (uVel) gl.uniform2f(uVel, vx, vy);
        const uSpeed = quad.getUniform("u_speed");
        if (uSpeed) gl.uniform1f(uSpeed, speed);
        const uPressed = quad.getUniform("u_pressed");
        if (uPressed) gl.uniform1f(uPressed, pressed);
        const uLight = quad.getUniform("u_light");
        if (uLight) gl.uniform1f(uLight, lightValue);
        quad.draw(RIM_CANVAS_PX, RIM_CANVAS_PX);
      }
    };

    const tick = (timestamp: number) => {
      rafId = null;
      if (disposed || (typeof document !== "undefined" && document.hidden)) {
        motion.lastTime = 0;
        return;
      }

      const dt =
        motion.lastTime === 0
          ? 0.016
          : Math.max(
              0.001,
              Math.min((timestamp - motion.lastTime) / 1000, 0.05),
            );
      motion.lastTime = timestamp;
      motion.elapsed += dt;

      const follow = 1 - Math.exp(-26 * dt);
      const dx = (motion.targetX - motion.x) * follow;
      const dy = (motion.targetY - motion.y) * follow;
      motion.x += dx;
      motion.y += dy;
      motion.vx = dx / dt;
      motion.vy = dy / dt;
      motion.pressed +=
        (motion.pressedTarget - motion.pressed) * Math.min(1, dt * 18);

      const speed = Math.hypot(motion.vx, motion.vy);
      applyTransforms(speed, motion.vx, motion.vy, motion.pressed);

      const distanceRemaining = Math.hypot(
        motion.targetX - motion.x,
        motion.targetY - motion.y,
      );
      const pressRemaining = Math.abs(motion.pressedTarget - motion.pressed);

      if (distanceRemaining > 0.15 || speed > 5 || pressRemaining > 0.01) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        motion.vx = 0;
        motion.vy = 0;
        motion.lastTime = 0;
        applyTransforms(0, 0, 0, motion.pressed);
      }
    };

    const scheduleFrame = () => {
      if (
        disposed ||
        rafId !== null ||
        (typeof document !== "undefined" && document.hidden)
      ) {
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        lastTouchAtRef.current =
          typeof performance !== "undefined" ? performance.now() : Date.now();
        setTouchSuspended(true);
        setPointerVisible(false);
        return;
      }

      const clientX = Number.isFinite(event.clientX)
        ? event.clientX
        : motion.targetX;
      const clientY = Number.isFinite(event.clientY)
        ? event.clientY
        : motion.targetY;

      const nextVariant = resolveCursorVariant(event);
      if (nextVariant !== variantRef.current) {
        variantRef.current = nextVariant;
        setVariant(nextVariant);
      }

      motion.targetX = clientX;
      motion.targetY = clientY;
      if (!motion.initialized) {
        motion.x = clientX;
        motion.y = clientY;
        motion.initialized = true;
        applyTransforms(0, 0, 0, motion.pressed);
      }

      setPointerVisible(true);
      scheduleFrame();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        lastTouchAtRef.current =
          typeof performance !== "undefined" ? performance.now() : Date.now();
        setTouchSuspended(true);
        setPointerVisible(false);
        return;
      }
      motion.pressedTarget = 1;
      scheduleFrame();
    };

    const handlePointerUp = () => {
      motion.pressedTarget = 0;
      scheduleFrame();
    };

    const handlePointerLeave = () => {
      setPointerVisible(false);
      motion.pressedTarget = 0;
      cancelLoop();
    };

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && document.hidden) {
        cancelLoop();
      }
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("blur", handlePointerLeave);
    if (typeof document !== "undefined") {
      document.addEventListener("pointerleave", handlePointerLeave);
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      disposed = true;
      cancelLoop();
      unsubTheme();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("blur", handlePointerLeave);
      if (typeof document !== "undefined") {
        document.removeEventListener("pointerleave", handlePointerLeave);
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange,
        );
      }
      rimResources?.quad.dispose();
    };
  }, [active]);

  // Allow hybrid touch+mouse devices to recover only on explicit mouse motion after cooldown.
  useEffect(() => {
    if (!eligible || !touchSuspended || typeof window === "undefined") {
      return undefined;
    }

    const handleMouseRecovery = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        return;
      }
      const now =
        typeof performance !== "undefined" ? performance.now() : Date.now();
      if (now - lastTouchAtRef.current > TOUCH_COOLDOWN_MS) {
        setTouchSuspended(false);
      }
    };

    window.addEventListener("pointermove", handleMouseRecovery, {
      passive: true,
    });
    return () => {
      window.removeEventListener("pointermove", handleMouseRecovery);
    };
  }, [eligible, touchSuspended]);

  if (!active) {
    return null;
  }

  const metrics = CURSOR_METRICS[variant];
  const isText = variant === "text";

  return (
    <div
      ref={cursorRef}
      data-spider-cursor=""
      data-variant={variant}
      aria-hidden="true"
      style={{
        opacity: pointerVisible ? 1 : 0,
      }}
      className="pointer-events-none fixed left-0 top-0 z-[90] select-none transition-opacity duration-150 will-change-transform"
    >
      <div
        data-spider-cursor-lens=""
        style={{
          width: `${metrics.width}px`,
          height: `${metrics.height}px`,
          borderRadius: "9999px",
        }}
        className={cn(
          "relative flex items-center justify-center transition-[width,height,background-color,border-color,box-shadow] duration-150 ease-out",
          isText
            ? "bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.65)]"
            : "border bg-background/15 backdrop-blur-[2px]",
          !isText &&
            (variant === "close" || variant === "zoom"
              ? "border-primary/70 shadow-[0_0_18px_hsl(var(--primary)/0.28)]"
              : variant === "button"
                ? "border-primary/55 shadow-[0_0_14px_hsl(var(--primary)/0.22)]"
                : "border-foreground/30 shadow-[0_0_12px_hsl(var(--accent)/0.16)]"),
        )}
      >
        {/* Squash-and-stretch optical lens + WebGL2 specular rim (always mounted to preserve WebGL2 context) */}
        <div
          ref={squashRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 overflow-hidden rounded-full transition-opacity duration-150 will-change-transform",
            isText ? "opacity-0" : "opacity-100",
          )}
        >
          <div
            style={{ filter: "url(#site-cursor-lens)" }}
            className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/15 via-transparent to-accent/15 opacity-80"
          />
          <canvas
            ref={rimCanvasRef}
            width={RIM_CANVAS_PX}
            height={RIM_CANVAS_PX}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full rounded-full"
          />
        </div>

        {/* Variant reticle indicators */}
        {variant === "dot" && (
          <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-primary/85" />
        )}
        {variant === "link" && (
          <AnimatedGlyph
            name="arrow"
            className="relative z-10 h-4 w-4 text-foreground"
          />
        )}
        {variant === "external" && (
          <AnimatedGlyph
            name="arrow-up-right"
            className="relative z-10 h-4 w-4 text-foreground"
          />
        )}
        {variant === "zoom" && (
          <>
            <span className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-primary/40" />
            <AnimatedGlyph
              name="search"
              className="relative z-10 h-4 w-4 text-primary"
            />
          </>
        )}
        {variant === "close" && (
          <AnimatedGlyph
            name="x"
            className="relative z-10 h-4 w-4 text-primary"
          />
        )}
      </div>
    </div>
  );
}
