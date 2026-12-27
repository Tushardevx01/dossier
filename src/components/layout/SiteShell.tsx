"use client";

import type { JSX, ReactNode } from "react";

import { Footer } from "@/components/layout/Footer";
import { IntroSplash } from "@/components/layout/IntroSplash";
import { Navbar } from "@/components/layout/Navbar";
import { SpiderCursor } from "@/components/layout/SpiderCursor";
import { SvgFilters } from "@/components/layout/SvgFilters";
import { UiSounds } from "@/components/layout/UiSounds";
import { UtilityControls } from "@/components/layout/UtilityControls";
import { SkyBackdrop } from "@/features/portfolio/gl/SkyBackdrop";

interface SiteShellProps {
  children: ReactNode;
}

/**
 * Persistent global chrome mounted once in RootLayout so WebGL2 backdrops,
 * SVG filters, audio delegation, and floating navigation survive View Transitions.
 */
export function SiteShell({ children }: SiteShellProps): JSX.Element {
  return (
    <>
      <SvgFilters />
      <UiSounds />
      <SpiderCursor />
      <IntroSplash />
      <SkyBackdrop />
      <Navbar />
      <UtilityControls />
      <div className="relative flex min-h-screen flex-col">
        <div className="relative z-10 flex-1">{children}</div>
        <Footer />
      </div>
    </>
  );
}
