import type { JSX } from "react";

const LENS_DISPLACEMENT_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">',
  "<defs>",
  '<radialGradient id="lens" cx="50%" cy="50%" r="50%">',
  '<stop offset="0%" stop-color="rgb(128,128,128)"/>',
  '<stop offset="68%" stop-color="rgb(156,112,128)"/>',
  '<stop offset="92%" stop-color="rgb(220,40,128)"/>',
  '<stop offset="100%" stop-color="rgb(128,128,128)"/>',
  "</radialGradient>",
  "</defs>",
  '<rect width="128" height="128" fill="url(#lens)"/>',
  "</svg>",
].join("");

const LENS_MAP_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(LENS_DISPLACEMENT_SVG)}`;

/**
 * Hidden global SVG `<defs>` filter registry driving gooey preview cards,
 * gooey tooltips, subtle fractal icon grain, and chromatic cursor refraction.
 * Uses strictly in-memory `data:` URIs for CSP `'self'` compliance.
 */
export function SvgFilters(): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
    >
      <defs>
        {/* Gooey morphing filter for LinkPreview cards and social pills */}
        <filter id="social-gooey" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>

        {/* Tight gooey merge filter for GooeyTooltip pill + stem */}
        <filter id="tip-goo" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -7"
            result="goo"
          />
          <feBlend in="SourceGraphic" in2="goo" mode="normal" />
        </filter>

        {/* Subtle comic-paper fractal grain applied to animated glyphs */}
        <filter id="icon-grain" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.14 0"
            result="grainAlpha"
          />
          <feComposite
            in="grainAlpha"
            in2="SourceAlpha"
            operator="in"
            result="clippedGrain"
          />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="clippedGrain" />
          </feMerge>
        </filter>

        {/* Radial displacement + RGB chromatic aberration blended via screen */}
        <filter
          id="site-cursor-lens"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={LENS_MAP_DATA_URI}
            result="lensMap"
            preserveAspectRatio="none"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="11"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispR"
          />
          <feColorMatrix
            in="dispR"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="redChannel"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="7"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispG"
          />
          <feColorMatrix
            in="dispG"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="greenChannel"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="3"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispB"
          />
          <feColorMatrix
            in="dispB"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blueChannel"
          />
          <feBlend
            in="redChannel"
            in2="greenChannel"
            mode="screen"
            result="rgBlend"
          />
          <feBlend in="rgBlend" in2="blueChannel" mode="screen" />
        </filter>
      </defs>
    </svg>
  );
}
