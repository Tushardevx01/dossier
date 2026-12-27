"use client";

import { useEffect, useRef, type JSX } from "react";

import { cn } from "@/lib/utils";
import {
  SKY_FRAGMENT_SHADER,
  SKY_VERTEX_SHADER,
  type SkyPreset,
  getSkyPresetUniforms,
  parseSkyPreset,
} from "./skyShader";
import { mountManagedQuadShader } from "./webgl";

interface SkyBackdropProps {
  className?: string;
}

function readSkyPresetFromLocation(): SkyPreset {
  if (typeof window === "undefined") {
    return "rain";
  }
  const params = new URLSearchParams(window.location.search);
  return parseSkyPreset(params.get("sky"), "rain");
}

/**
 * Full-width `h-[22rem]` WebGL2 atmospheric NYC skyline & storm backdrop with
 * CSS fallback gradients, `?sky=` preset preview, theme transitions, and
 * automatic off-screen / hidden / reduced-motion pausing.
 */
export function SkyBackdrop({ className }: SkyBackdropProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    let activePreset = readSkyPresetFromLocation();

    const controller = mountManagedQuadShader({
      canvas,
      vertexSource: SKY_VERTEX_SHADER,
      fragmentSource: SKY_FRAGMENT_SHADER,
      uniformNames: ["u_rain", "u_cloudCover", "u_storm", "u_sunset"],
      onRender: ({ gl, getUniform }) => {
        const uniforms = getSkyPresetUniforms(activePreset);
        const rainLoc = getUniform("u_rain");
        if (rainLoc) gl.uniform1f(rainLoc, uniforms.rain);
        const cloudLoc = getUniform("u_cloudCover");
        if (cloudLoc) gl.uniform1f(cloudLoc, uniforms.cloudCover);
        const stormLoc = getUniform("u_storm");
        if (stormLoc) gl.uniform1f(stormLoc, uniforms.storm);
        const sunsetLoc = getUniform("u_sunset");
        if (sunsetLoc) gl.uniform1f(sunsetLoc, uniforms.sunset);
      },
    });

    const handlePopState = () => {
      const next = readSkyPresetFromLocation();
      if (next !== activePreset) {
        activePreset = next;
        controller.redraw();
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      controller.dispose();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 -z-10 h-[22rem] select-none overflow-hidden",
        className,
      )}
    >
      {/* CSS fallback Spider-Verse horizon gradient when WebGL2 is unavailable */}
      <div
        data-gl-fallback="sky"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_18%,hsl(var(--secondary)/0.12),transparent_56%),radial-gradient(ellipse_at_24%_12%,hsl(var(--primary)/0.10),transparent_52%),linear-gradient(180deg,hsl(var(--muted)/0.72)_0%,transparent_100%)] dark:bg-[radial-gradient(ellipse_at_75%_18%,hsl(var(--secondary)/0.18),transparent_56%),radial-gradient(ellipse_at_24%_12%,hsl(var(--primary)/0.18),transparent_52%),linear-gradient(180deg,rgba(10,12,24,0.88)_0%,transparent_100%)]"
      />
      <canvas ref={canvasRef} className="relative block h-full w-full" />
    </div>
  );
}
