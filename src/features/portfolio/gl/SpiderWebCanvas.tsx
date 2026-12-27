"use client";

import { useEffect, useRef, type JSX } from "react";

import { cn } from "@/lib/utils";
import { mountManagedQuadShader } from "./webgl";
import {
  WEB_FRAGMENT_SHADER,
  WEB_VERTEX_SHADER,
  createRippleBuffer,
  pushRipple,
} from "./webShader";

interface SpiderWebCanvasProps {
  className?: string;
}

/**
 * Full-bleed `h-[260px] sm:h-[360px]` WebGL2 rooftop web-strand & ember
 * canvas with pointer proximity tension, 4-slot click shockwave ripple buffer,
 * CSS fallback gradient, and automatic off-screen / hidden / reduced-motion pause.
 */
export function SpiderWebCanvas({
  className,
}: SpiderWebCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const ripples = createRippleBuffer();
    let pointerTargetX = 0.5;
    let pointerTargetY = 0.5;
    let pointerTargetActive = 0;
    let pointerCurrentX = 0.5;
    let pointerCurrentY = 0.5;
    let pointerCurrentActive = 0;
    let getElapsedTime = () => 0;

    const controller = mountManagedQuadShader({
      canvas,
      vertexSource: WEB_VERTEX_SHADER,
      fragmentSource: WEB_FRAGMENT_SHADER,
      uniformNames: ["u_pointer", "u_ripples[0]"],
      onRender: ({ gl, dt, getUniform }) => {
        const smoothing = Math.min(1, dt * 10);
        pointerCurrentX += (pointerTargetX - pointerCurrentX) * smoothing;
        pointerCurrentY += (pointerTargetY - pointerCurrentY) * smoothing;
        pointerCurrentActive +=
          (pointerTargetActive - pointerCurrentActive) * smoothing;

        const ptrLoc = getUniform("u_pointer");
        if (ptrLoc) {
          gl.uniform3f(
            ptrLoc,
            pointerCurrentX,
            pointerCurrentY,
            pointerCurrentActive,
          );
        }

        const ripLoc = getUniform("u_ripples[0]");
        if (ripLoc) {
          gl.uniform4fv(ripLoc, ripples.data);
        }
      },
    });

    getElapsedTime = controller.getElapsedTime;

    const toCanvasUv = (
      clientX: number,
      clientY: number,
    ): { x: number; y: number } | null => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return null;
      }
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      return {
        x: (clientX - rect.left) / rect.width,
        y: 1 - (clientY - rect.top) / rect.height,
      };
    };

    const handlePointerMove = (event: PointerEvent) => {
      const uv = toCanvasUv(event.clientX, event.clientY);
      if (!uv) {
        pointerTargetActive = 0;
        return;
      }
      pointerTargetX = uv.x;
      pointerTargetY = uv.y;
      pointerTargetActive = 1;
    };

    const handlePointerDown = (event: PointerEvent) => {
      const uv = toCanvasUv(event.clientX, event.clientY);
      if (!uv) {
        return;
      }
      pointerTargetX = uv.x;
      pointerTargetY = uv.y;
      pointerTargetActive = 1;
      pushRipple(ripples, uv.x, uv.y, getElapsedTime(), 1);
    };

    const handlePointerClear = () => {
      pointerTargetActive = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    window.addEventListener("blur", handlePointerClear);
    if (typeof document !== "undefined") {
      document.addEventListener("pointerleave", handlePointerClear);
    }

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("blur", handlePointerClear);
      if (typeof document !== "undefined") {
        document.removeEventListener("pointerleave", handlePointerClear);
      }
      controller.dispose();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-[260px] sm:h-[360px] select-none overflow-hidden",
        className,
      )}
    >
      {/* CSS fallback Spider-Verse rooftop ambient glow when WebGL2 is unavailable */}
      <div
        data-gl-fallback="web"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_82%,hsl(var(--primary)/0.08),transparent_54%),radial-gradient(ellipse_at_82%_76%,hsl(var(--secondary)/0.08),transparent_54%)] dark:bg-[radial-gradient(ellipse_at_18%_82%,hsl(var(--primary)/0.14),transparent_54%),radial-gradient(ellipse_at_82%_76%,hsl(var(--secondary)/0.14),transparent_54%)]"
      />
      <canvas ref={canvasRef} className="relative block h-full w-full" />
    </div>
  );
}
