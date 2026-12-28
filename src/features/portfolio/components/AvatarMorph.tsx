"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type JSX } from "react";

import { AVATAR_FRAGMENT_SHADER } from "@/features/portfolio/gl/avatarShader";
import {
  FULLSCREEN_QUAD_VERTEX_SHADER,
  MAX_CANVAS_DPR,
  createQuadProgram,
  getWebGL2Context,
  isDocumentHidden,
  observeElementResize,
  observeElementVisibility,
  prefersReducedMotion,
  resizeCanvasToDisplaySize,
  subscribeReducedMotion,
  subscribeThemeLight,
} from "@/features/portfolio/gl/webgl";
import { readStoredTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export interface AvatarMorphProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}

/**
 * Interactive Spider-Verse portrait frame pairing an immediate `<Image priority />`
 * fallback underneath a WebGL2 comic-halftone & symbiote-burn morph canvas.
 * Reuses shared `webgl.ts` context/quad utilities and degrades cleanly when
 * WebGL2 is unavailable or `prefers-reduced-motion: reduce` is enabled.
 */
export function AvatarMorph({
  src,
  alt,
  width,
  height,
  className,
}: AvatarMorphProps): JSX.Element {
  const [morphed, setMorphed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [glReady, setGlReady] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const morphTargetRef = useRef(0);
  const syncVisualStateRef = useRef<(() => void) | null>(null);

  const activeMorph = morphed || hovered;
  morphTargetRef.current = activeMorph ? 1 : 0;

  useEffect(() => {
    syncVisualStateRef.current?.();
  }, [activeMorph]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const gl = getWebGL2Context(canvas);
    if (!gl) {
      setGlReady(false);
      return undefined;
    }

    const quad = createQuadProgram(
      gl,
      FULLSCREEN_QUAD_VERTEX_SHADER,
      AVATAR_FRAGMENT_SHADER,
    );
    if (!quad) {
      setGlReady(false);
      return undefined;
    }

    const texture = gl.createTexture();
    if (!texture) {
      quad.dispose();
      setGlReady(false);
      return undefined;
    }

    // Warm uniform locations once
    const uTex = quad.getUniform("u_tex");
    const uMorph = quad.getUniform("u_morph");
    const uTime = quad.getUniform("u_time");
    const uResolution = quad.getUniform("u_resolution");
    const uTexSize = quad.getUniform("u_texSize");
    const uLight = quad.getUniform("u_light");

    let disposed = false;
    let textureReady = false;
    let texWidth = width || 1;
    let texHeight = height || 1;
    let rafId: number | null = null;
    let isVisible = true;
    let isHidden = isDocumentHidden();
    let isReduced = prefersReducedMotion();
    let lightTarget = readStoredTheme() === "light" ? 1 : 0;
    let lightCurrent = lightTarget;
    let morphCurrent = morphTargetRef.current;
    let elapsedTime = 0;
    let lastTimestamp: number | null = null;
    let dimensions = resizeCanvasToDisplaySize(canvas, MAX_CANVAS_DPR);

    const stopLoop = () => {
      if (rafId !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = null;
    };

    const drawFrame = (dt: number) => {
      if (disposed || !textureReady) {
        return;
      }

      const morphTarget = morphTargetRef.current;
      if (isReduced) {
        morphCurrent = morphTarget;
        lightCurrent = lightTarget;
      } else {
        const morphStep = Math.min(1, dt * 5.2);
        morphCurrent += (morphTarget - morphCurrent) * morphStep;
        if (Math.abs(morphTarget - morphCurrent) < 0.002) {
          morphCurrent = morphTarget;
        }

        const lightStep = Math.min(1, dt * 6);
        lightCurrent += (lightTarget - lightCurrent) * lightStep;
        if (Math.abs(lightTarget - lightCurrent) < 0.002) {
          lightCurrent = lightTarget;
        }
      }

      gl.useProgram(quad.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);

      if (uTex) gl.uniform1i(uTex, 0);
      if (uMorph) gl.uniform1f(uMorph, morphCurrent);
      if (uTime) gl.uniform1f(uTime, elapsedTime);
      if (uResolution) {
        gl.uniform2f(uResolution, dimensions.width, dimensions.height);
      }
      if (uTexSize) gl.uniform2f(uTexSize, texWidth, texHeight);
      if (uLight) gl.uniform1f(uLight, lightCurrent);

      quad.draw(dimensions.width, dimensions.height);
    };

    const needsAnimation = (): boolean => {
      const morphTarget = morphTargetRef.current;
      return (
        morphTarget > 0 ||
        Math.abs(morphTarget - morphCurrent) > 0.002 ||
        Math.abs(lightTarget - lightCurrent) > 0.002
      );
    };

    const tick = (timestamp: number) => {
      rafId = null;
      if (disposed || !textureReady || !isVisible || isHidden || isReduced) {
        lastTimestamp = null;
        return;
      }

      const dt =
        lastTimestamp === null
          ? 0.016
          : Math.max(0.001, Math.min((timestamp - lastTimestamp) / 1000, 0.1));
      lastTimestamp = timestamp;
      elapsedTime += dt;

      drawFrame(dt);

      if (
        !disposed &&
        textureReady &&
        isVisible &&
        !isHidden &&
        !isReduced &&
        needsAnimation()
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastTimestamp = null;
      }
    };

    const syncLoop = () => {
      if (disposed || !textureReady) {
        return;
      }

      if (isReduced) {
        stopLoop();
        drawFrame(0.016);
        return;
      }

      if (isVisible && !isHidden && needsAnimation()) {
        if (rafId === null && typeof window !== "undefined") {
          lastTimestamp = null;
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };

    syncVisualStateRef.current = syncLoop;

    const unsubVisibility = observeElementVisibility(canvas, (visible) => {
      isVisible = visible;
      syncLoop();
    });

    const unsubResize = observeElementResize(canvas, () => {
      dimensions = resizeCanvasToDisplaySize(canvas, MAX_CANVAS_DPR);
      drawFrame(0.016);
    });

    const unsubReduced = subscribeReducedMotion((reduced) => {
      isReduced = reduced;
      if (reduced) {
        stopLoop();
        drawFrame(0.016);
      } else {
        syncLoop();
      }
    });

    const unsubTheme = subscribeThemeLight((isLight) => {
      lightTarget = isLight ? 1 : 0;
      if (isReduced || !isVisible || isHidden) {
        lightCurrent = lightTarget;
        drawFrame(0.016);
      } else {
        syncLoop();
      }
    });

    const handleVisibilityChange = () => {
      isHidden = isDocumentHidden();
      syncLoop();
    };
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    let img: HTMLImageElement | null = null;
    if (typeof window !== "undefined" && typeof window.Image === "function") {
      img = new window.Image();
      img.decoding = "async";
      if (/^https?:\/\//i.test(src)) {
        img.crossOrigin = "anonymous";
      }

      img.onload = () => {
        if (disposed || !img) {
          return;
        }
        texWidth = img.naturalWidth || width || 1;
        texHeight = img.naturalHeight || height || 1;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          img,
        );

        textureReady = true;
        setGlReady(true);
        dimensions = resizeCanvasToDisplaySize(canvas, MAX_CANVAS_DPR);
        drawFrame(0.016);
        syncLoop();
      };

      img.onerror = () => {
        if (!disposed) {
          setGlReady(false);
        }
      };

      img.src = src;
    }

    return () => {
      disposed = true;
      syncVisualStateRef.current = null;
      stopLoop();
      if (img) {
        img.onload = null;
        img.onerror = null;
      }
      unsubVisibility();
      unsubResize();
      unsubReduced();
      unsubTheme();
      if (typeof document !== "undefined") {
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange,
        );
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.deleteTexture(texture);
      quad.dispose();
    };
  }, [src, width, height]);

  return (
    <button
      type="button"
      onClick={() => setMorphed((prev) => !prev)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Morph portrait"
      aria-pressed={morphed}
      data-cursor="zoom"
      data-sound="thwip"
      className={cn(
        "group/avatar relative block overflow-hidden rounded-2xl border bg-card/90 text-left shadow-lg transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
        morphed
          ? "border-primary/70 shadow-[0_0_28px_hsl(var(--primary)/0.25)]"
          : "border-border/80 hover:border-primary/50 hover:shadow-[0_0_22px_hsl(var(--primary)/0.16)]",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority
        className={cn(
          "block h-full w-full object-cover transition-all duration-500 ease-out motion-reduce:transition-none",
          !glReady &&
            (activeMorph
              ? "scale-[1.03] contrast-125 saturate-150"
              : "grayscale group-hover/avatar:grayscale-0 group-hover/avatar:scale-[1.02]"),
        )}
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 block h-full w-full transition-opacity duration-300 motion-reduce:transition-none",
          glReady ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Subtle corner halftone / Spider-Verse mode badge */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider backdrop-blur-md transition-colors duration-200",
          morphed
            ? "border-primary/60 bg-primary/90 text-primary-foreground"
            : "border-border/70 bg-background/80 text-foreground/85",
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            morphed ? "bg-primary-foreground" : "bg-primary",
          )}
        />
        {morphed ? "Halftone" : "Morph"}
      </span>
    </button>
  );
}
