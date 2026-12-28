import { FULLSCREEN_QUAD_VERTEX_SHADER } from "./webgl";

export type SkyPreset = "storm" | "rain" | "clear" | "partly" | "sunset";

export const SKY_PRESETS: readonly SkyPreset[] = [
  "storm",
  "rain",
  "clear",
  "partly",
  "sunset",
] as const;

export interface SkyUniformValues {
  rain: number;
  cloudCover: number;
  storm: number;
  sunset: number;
}

const SKY_PRESET_SET = new Set<string>(SKY_PRESETS);

const SKY_PRESET_UNIFORMS: Record<SkyPreset, SkyUniformValues> = {
  storm: { rain: 1.0, cloudCover: 0.88, storm: 1.0, sunset: 0.0 },
  rain: { rain: 0.72, cloudCover: 0.68, storm: 0.28, sunset: 0.0 },
  partly: { rain: 0.0, cloudCover: 0.45, storm: 0.0, sunset: 0.0 },
  clear: { rain: 0.0, cloudCover: 0.14, storm: 0.0, sunset: 0.0 },
  sunset: { rain: 0.08, cloudCover: 0.42, storm: 0.0, sunset: 1.0 },
};

/**
 * Strictly validates `?sky=` query input against the known preset union,
 * ignoring unknown or unsafe strings.
 */
export function parseSkyPreset(
  raw: string | null | undefined,
  fallback: SkyPreset = "rain",
): SkyPreset {
  if (typeof raw !== "string") {
    return fallback;
  }
  const normalized = raw.trim().toLowerCase();
  if (SKY_PRESET_SET.has(normalized)) {
    return normalized as SkyPreset;
  }
  return fallback;
}

/**
 * Maps a validated `SkyPreset` to shader uniform values.
 */
export function getSkyPresetUniforms(preset: SkyPreset): SkyUniformValues {
  return SKY_PRESET_UNIFORMS[preset];
}

export const SKY_VERTEX_SHADER = FULLSCREEN_QUAD_VERTEX_SHADER;

export const SKY_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_light;
uniform float u_rain;
uniform float u_cloudCover;
uniform float u_storm;
uniform float u_sunset;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * valueNoise(p);
    p = rot * p * 2.02 + vec2(13.7, 7.1);
    amp *= 0.5;
  }
  return value;
}

float skylineMask(float x, float y, float scale, float seedOffset, out float litWindow) {
  float col = floor(x * scale + seedOffset);
  float localX = fract(x * scale + seedOffset);
  float h1 = hash11(col * 1.37 + seedOffset);
  float h2 = hash11(col * 2.91 + seedOffset * 3.1);

  float height = 0.14 + h1 * 0.22;
  // Occasional stepped skyscraper tower & antenna spire
  if (h2 > 0.72) {
    float centerDist = abs(localX - 0.5);
    if (centerDist < 0.26) {
      height += 0.075;
    }
    if (centerDist < 0.045) {
      height += 0.055;
    }
  }

  float building = step(y, height);
  // Subtle rooftop window grid
  vec2 winUv = vec2(localX * 5.0, y * 48.0);
  vec2 winCell = floor(winUv);
  vec2 winFract = fract(winUv);
  float winSeed = hash21(vec2(col * 7.0 + winCell.x, winCell.y + seedOffset));
  float frame = step(0.24, winFract.x) * step(winFract.x, 0.76) *
                step(0.28, winFract.y) * step(winFract.y, 0.72);
  float blink = step(0.79, winSeed) * (0.75 + 0.25 * sin(u_time * 1.8 + winSeed * 40.0));
  litWindow = building * frame * blink * step(0.11, y) * step(y, height - 0.015);
  return building;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Base Spider-Verse Noir vs Daily Bugle Paper sky gradients
  vec3 noirZenith = vec3(0.028, 0.032, 0.068);
  vec3 noirHorizon = vec3(0.088, 0.048, 0.125);
  vec3 noirSky = mix(noirHorizon, noirZenith, smoothstep(0.12, 0.96, uv.y));
  noirSky += vec3(0.16, 0.02, 0.06) * exp(-abs(uv.x - 0.24) * 3.8) * (1.0 - uv.y) * 0.55;
  noirSky += vec3(0.02, 0.08, 0.20) * exp(-abs(uv.x - 0.78) * 3.4) * (1.0 - uv.y) * 0.55;

  vec3 paperZenith = vec3(0.76, 0.83, 0.91);
  vec3 paperHorizon = vec3(0.96, 0.93, 0.89);
  vec3 paperSky = mix(paperHorizon, paperZenith, smoothstep(0.1, 0.95, uv.y));

  vec3 col = mix(noirSky, paperSky, u_light);

  // Sunset Spider-Verse crimson/amber horizon glow
  if (u_sunset > 0.01) {
    vec3 duskZenith = mix(vec3(0.11, 0.08, 0.24), vec3(0.45, 0.52, 0.76), u_light);
    vec3 duskHorizon = mix(vec3(0.84, 0.20, 0.34), vec3(0.98, 0.62, 0.36), 1.0 - uv.y * 0.4);
    vec3 sunsetSky = mix(duskHorizon, duskZenith, smoothstep(0.12, 0.92, uv.y));
    col = mix(col, sunsetSky, u_sunset * 0.85);
  }

  // Twinkling stars & periodic shooting star
  float nightVisibility = (1.0 - u_light) * (1.0 - u_sunset * 0.42);
  if (nightVisibility > 0.01) {
    vec2 starGrid = p * 54.0;
    vec2 starId = floor(starGrid);
    vec2 starLocal = fract(starGrid) - 0.5;
    float starRnd = hash21(starId);
    if (starRnd > 0.935) {
      float starDist = length(starLocal - (vec2(hash11(starRnd * 19.0), hash11(starRnd * 37.0)) - 0.5) * 0.55);
      float twinkle = 0.55 + 0.45 * sin(u_time * (1.4 + starRnd * 3.4) + starRnd * 32.0);
      float starCore = (1.0 - smoothstep(0.01, 0.14, starDist)) * twinkle * smoothstep(0.28, 0.85, uv.y);
      col += vec3(0.84, 0.92, 1.0) * starCore * nightVisibility * (1.0 - u_cloudCover * 0.72);
    }

    // Periodic shooting star every ~9.5s
    float cycle = floor(u_time / 9.5);
    float phase = fract(u_time / 9.5);
    if (phase > 0.05 && phase < 0.22 && u_cloudCover < 0.78) {
      float prog = (phase - 0.05) / 0.17;
      float startX = (0.2 + 0.55 * hash11(cycle * 5.7)) * aspect;
      vec2 head = vec2(startX + prog * 0.38, 0.88 - prog * 0.24);
      vec2 dir = normalize(vec2(0.38, -0.24));
      vec2 rel = p - head;
      float along = dot(rel, -dir);
      float perp = length(rel - (-dir) * along);
      float streak = (1.0 - smoothstep(0.0, 0.008, perp)) * (1.0 - smoothstep(0.0, 0.18, along)) * step(0.0, along);
      float fade = sin(prog * 3.14159);
      col += vec3(0.75, 0.92, 1.0) * streak * fade * nightVisibility;
    }
  }

  // Moon / Sun disc
  vec2 celestialPos = vec2(aspect * mix(0.76, 0.28, u_sunset), mix(0.74, 0.48, u_sunset));
  float celestialDist = length(p - celestialPos);
  float disc = 1.0 - smoothstep(0.056, 0.062, celestialDist);
  float halo = exp(-celestialDist * 9.5) * 0.38;
  vec3 celestialCol = mix(
    vec3(0.86, 0.93, 1.0),
    vec3(1.0, 0.82, 0.56),
    max(u_light * 0.65, u_sunset)
  );
  col += celestialCol * (disc * (0.85 - u_cloudCover * 0.45) + halo * (1.0 - u_cloudCover * 0.35));

  // Lightning timing & internal cloud flash
  float flashSlot = floor(u_time * 0.25);
  float flashElapsed = fract(u_time * 0.25) / 0.25;
  float flashChance = step(mix(1.05, 0.45, u_storm), hash11(flashSlot * 13.7));
  float flashEnv =
    (exp(-flashElapsed * 13.0) +
      0.65 * exp(-max(flashElapsed - 0.14, 0.0) * 18.0) * step(0.14, flashElapsed)) *
    flashChance *
    u_storm;
  float boltX = (0.18 + 0.64 * hash11(flashSlot * 29.1)) * aspect;

  // Volumetric FBM clouds
  vec2 cloudUv = vec2(p.x * 1.35 + u_time * 0.016, p.y * 2.6);
  float n1 = fbm(cloudUv);
  float n2 = fbm(cloudUv * 1.85 - vec2(u_time * 0.024, 0.0));
  float cloudShape = mix(n1, n2, 0.38);
  float threshold = clamp(0.82 - u_cloudCover * 0.46, 0.22, 0.88);
  float cloudMask = smoothstep(threshold, threshold + 0.24, cloudShape) * smoothstep(0.12, 0.55, uv.y);

  vec3 noirCloudBase = vec3(0.055, 0.064, 0.115);
  vec3 noirCloudRim = mix(vec3(0.16, 0.28, 0.52), vec3(0.84, 0.24, 0.36), u_sunset * 0.8 + 0.2 * (1.0 - uv.x));
  vec3 paperCloudBase = vec3(0.86, 0.88, 0.91);
  vec3 paperCloudRim = vec3(0.99, 0.97, 0.94);

  vec3 cloudCol = mix(
    mix(noirCloudBase, noirCloudRim, smoothstep(0.35, 0.85, n2) * 0.55),
    mix(paperCloudBase, paperCloudRim, smoothstep(0.35, 0.85, n2) * 0.75),
    u_light
  );

  // Lightning illuminates cloud interior & adds jagged sky bolt
  float flashRadius = exp(-abs(p.x - boltX) * 2.2);
  cloudCol += vec3(0.65, 0.82, 1.0) * flashEnv * flashRadius * (0.45 + cloudShape);

  if (flashEnv > 0.02) {
    float zig = (valueNoise(vec2(uv.y * 22.0, flashSlot * 9.0)) - 0.5) * 0.075;
    float boltDist = abs(p.x - (boltX + zig));
    float boltLine = (1.0 - smoothstep(0.001, 0.008, boltDist)) * smoothstep(0.24, 0.78, uv.y);
    col += vec3(0.88, 0.95, 1.0) * boltLine * flashEnv * 1.4;
  }

  col = mix(col, cloudCol, cloudMask * mix(0.82, 0.65, u_light));

  // Procedural NYC skyline silhouettes (far + near parallax layers)
  float farWin = 0.0;
  float farSkyline = skylineMask(uv.x, uv.y - 0.03, 18.0, 4.0, farWin);
  vec3 farCol = mix(vec3(0.045, 0.048, 0.085), vec3(0.70, 0.74, 0.81), u_light);
  farCol += vec3(0.18, 0.28, 0.55) * flashEnv * 0.35;
  col = mix(col, farCol, farSkyline * 0.85);
  col += mix(vec3(0.20, 0.62, 0.95), vec3(0.85, 0.22, 0.32), hash11(floor(uv.x * 18.0))) * farWin * (1.0 - u_light) * 0.35;

  float nearWin = 0.0;
  float nearSkyline = skylineMask(uv.x, uv.y, 13.0, 19.0, nearWin);
  vec3 nearCol = mix(vec3(0.024, 0.025, 0.045), vec3(0.20, 0.22, 0.28), u_light);
  col = mix(col, nearCol, nearSkyline * 0.95);
  vec3 winPalette = hash11(floor(uv.x * 13.0) * 5.3) > 0.58
    ? vec3(0.95, 0.22, 0.38)
    : vec3(0.24, 0.82, 0.98);
  col += winPalette * nearWin * (1.0 - u_light) * 0.72;

  // 3-layer angled neon-lit rain streaks
  if (u_rain > 0.01) {
    float rainAccum = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float density = 28.0 + fi * 16.0;
      float speed = 2.4 + fi * 0.85;
      vec2 rUv = vec2(p.x + uv.y * 0.18, uv.y) * vec2(density, 4.2 + fi * 1.4);
      rUv.y += u_time * speed;
      vec2 rId = floor(rUv);
      vec2 rLocal = fract(rUv);
      float rSeed = hash21(vec2(rId.x, rId.y + fi * 31.0));
      if (rSeed > 0.74) {
        float xDist = abs(rLocal.x - 0.5);
        float streakX = 1.0 - smoothstep(0.01, 0.08, xDist);
        float streakY = smoothstep(0.05, 0.35, rLocal.y) * (1.0 - smoothstep(0.45, 0.95, rLocal.y));
        rainAccum += streakX * streakY * (0.42 - fi * 0.08);
      }
    }
    vec3 rainCol = mix(
      mix(vec3(0.45, 0.78, 1.0), vec3(0.95, 0.28, 0.46), step(0.62, uv.x) * 0.35),
      vec3(0.32, 0.42, 0.56),
      u_light
    );
    col += rainCol * rainAccum * u_rain * 0.65;
  }

  // Subtle upper-corner comic Ben-Day halftone dot screen
  float cornerMask =
    smoothstep(0.38, 1.05, length((uv - vec2(0.5, 0.18)) * vec2(1.05, 1.0))) *
    smoothstep(0.42, 0.96, uv.y);
  mat2 dotRot = mat2(0.7071, -0.7071, 0.7071, 0.7071);
  vec2 dotGrid = fract((dotRot * gl_FragCoord.xy) / 7.5) - 0.5;
  float dotPattern = 1.0 - smoothstep(0.14, 0.26, length(dotGrid));
  col *= mix(1.0, mix(0.84, 0.92, u_light), cornerMask * dotPattern * 0.42);

  // Ordered 8-bit dither to prevent gradient banding
  float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  col += dither / 255.0;

  // Premultiplied alpha fade smoothly dissolving downward toward --background
  float alphaFade = smoothstep(0.0, 0.34, uv.y);
  float alpha = alphaFade * mix(0.94, 0.64, u_light);

  fragColor = vec4(clamp(col, 0.0, 1.0) * alpha, alpha);
}
`;
