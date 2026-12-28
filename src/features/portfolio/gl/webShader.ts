import { FULLSCREEN_QUAD_VERTEX_SHADER } from "./webgl";

export const RIPPLE_BUFFER_SIZE = 4;

export interface RippleBuffer {
  data: Float32Array;
  cursor: number;
}

/**
 * Allocates a 4-slot ring buffer (`vec4[4]`) storing `(x, y, timestamp, strength)`
 * for click/tap shockwave ripples along the rooftop web strands.
 */
export function createRippleBuffer(): RippleBuffer {
  const data = new Float32Array(RIPPLE_BUFFER_SIZE * 4);
  for (let i = 0; i < RIPPLE_BUFFER_SIZE; i += 1) {
    data[i * 4 + 2] = -100;
    data[i * 4 + 3] = 0;
  }
  return { data, cursor: 0 };
}

/**
 * Pushes a new shockwave ripple into the ring buffer, overwriting the oldest entry.
 */
export function pushRipple(
  buffer: RippleBuffer,
  x: number,
  y: number,
  time: number,
  strength = 1,
): void {
  const offset = buffer.cursor * 4;
  buffer.data[offset] = x;
  buffer.data[offset + 1] = y;
  buffer.data[offset + 2] = time;
  buffer.data[offset + 3] = strength;
  buffer.cursor = (buffer.cursor + 1) % RIPPLE_BUFFER_SIZE;
}

export const WEB_VERTEX_SHADER = FULLSCREEN_QUAD_VERTEX_SHADER;

export const WEB_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_light;
uniform vec3 u_pointer;
uniform vec4 u_ripples[4];

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float evalCornerWeb(
  vec2 pos,
  vec2 anchor,
  float spokes,
  float ringFreq,
  float maxR,
  float windPhase
) {
  pos += vec2(
    sin(u_time * 0.72 + pos.y * 2.8 + windPhase),
    cos(u_time * 0.58 + pos.x * 2.2 - windPhase)
  ) * 0.004;

  vec2 d = pos - anchor;
  float r = length(d);
  if (r > maxR || r < 0.01) {
    return 0.0;
  }

  float a = atan(d.y, d.x);
  float sector = 6.2831853 / spokes;
  float modA = abs(mod(a + sector * 0.5, sector) - sector * 0.5);
  float spokeDist = sin(modA) * r;
  float spokeLine = 1.0 - smoothstep(0.0009, 0.0048, spokeDist);

  float sag = cos(a * spokes) * 0.011 * (0.35 + r);
  float ringPhase = fract((r + sag) * ringFreq);
  float ringDist = min(ringPhase, 1.0 - ringPhase) / ringFreq;
  float ringLine = 1.0 - smoothstep(0.0008, 0.0038, ringDist);

  float envelope =
    (1.0 - smoothstep(maxR * 0.58, maxR, r)) * smoothstep(0.02, 0.14, r);
  return clamp(max(spokeLine, ringLine * 0.9), 0.0, 1.0) * envelope;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Pointer proximity tension displacement
  vec2 ptr = vec2(u_pointer.x * aspect, u_pointer.y);
  vec2 toPtr = ptr - p;
  float dPtr = length(toPtr);
  float ptrField = u_pointer.z * exp(-dPtr * 3.1);
  vec2 disp = (dPtr > 0.0001 ? normalize(toPtr) : vec2(0.0)) * ptrField * 0.042;

  // Shockwave ripple ring buffer displacement & strand energy
  float rippleGlow = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 rip = u_ripples[i];
    if (rip.w > 0.001) {
      float age = u_time - rip.z;
      if (age >= 0.0 && age < 2.6) {
        vec2 origin = vec2(rip.x * aspect, rip.y);
        vec2 rVec = p - origin;
        float rDist = length(rVec);
        float radius = age * 0.72;
        float dr = (rDist - radius) / 0.068;
        float ring = exp(-(dr * dr)) * exp(-age * 1.25) * rip.w;
        disp += (rDist > 0.0001 ? normalize(rVec) : vec2(0.0)) * ring * 0.030;
        rippleGlow += ring;
      }
    }
  }

  vec2 warpedP = p + disp;

  // Corner-anchored rooftop spider webs + subtle lower bridge web
  float webLeft = evalCornerWeb(
    warpedP,
    vec2(-0.04 * aspect, 1.05),
    14.0,
    9.5,
    max(0.88, aspect * 0.56),
    0.0
  );
  float webRight = evalCornerWeb(
    warpedP,
    vec2(1.04 * aspect, 0.98),
    14.0,
    10.2,
    max(0.84, aspect * 0.54),
    2.1
  );
  float webCenter = evalCornerWeb(
    warpedP,
    vec2(0.50 * aspect, -0.34),
    16.0,
    11.0,
    0.66,
    4.2
  );

  float webMask = clamp(max(webLeft, max(webRight, webCenter * 0.75)), 0.0, 1.0);

  // Drifting rooftop embers (dark mode) / subtle rain mist flecks (light mode)
  float emberMask = 0.0;
  vec3 emberTint = vec3(0.0);
  for (int l = 0; l < 2; l++) {
    float fl = float(l);
    vec2 gUv = p * (8.5 + fl * 6.5) + vec2(u_time * (0.11 - fl * 0.04), -u_time * (0.24 + fl * 0.14));
    vec2 gId = floor(gUv);
    vec2 gLocal = fract(gUv) - 0.5;
    float seed = hash21(gId + fl * 37.0);
    if (seed > 0.78) {
      vec2 offset = vec2(hash21(gId * 1.7 + 3.1), hash21(gId * 2.3 + 7.9)) - 0.5;
      float d = length(gLocal - offset * 0.55);
      float pulse = 0.6 + 0.4 * sin(u_time * (2.0 + seed * 3.0) + seed * 18.0);
      float glow = exp(-d * 10.5) * pulse * (0.55 - fl * 0.15);
      emberMask += glow;
      emberTint += (seed > 0.90 ? vec3(0.95, 0.22, 0.40) : vec3(0.22, 0.84, 0.98)) * glow;
    }
  }

  vec3 baseSilk = mix(vec3(0.64, 0.74, 0.94), vec3(0.18, 0.19, 0.25), u_light);
  vec3 tensionAccent = mix(vec3(0.95, 0.18, 0.38), vec3(0.16, 0.84, 0.98), clamp(uv.x, 0.0, 1.0));
  vec3 strandCol = mix(baseSilk, tensionAccent, clamp(ptrField * 0.85 + rippleGlow * 1.15, 0.0, 1.0));

  vec3 particleCol = mix(
    emberTint,
    vec3(0.28, 0.34, 0.46) * emberMask * 0.55,
    u_light
  );

  // Faint radial atmospheric rooftop glow behind the web
  vec3 ambientGlow = mix(
    vec3(0.16, 0.03, 0.07) * exp(-length(uv - vec2(0.22, 0.35)) * 2.4) +
      vec3(0.03, 0.10, 0.22) * exp(-length(uv - vec2(0.78, 0.30)) * 2.4),
    vec3(0.92, 0.88, 0.84) * 0.08,
    u_light
  );

  float topFade = 1.0 - smoothstep(0.70, 1.0, uv.y);
  float strandAlpha = webMask * mix(0.32 + ptrField * 0.38 + rippleGlow * 0.52, 0.20 + ptrField * 0.28 + rippleGlow * 0.38, u_light);
  float emberAlpha = clamp(emberMask * mix(0.55, 0.24, u_light), 0.0, 0.65);

  vec3 col = ambientGlow + strandCol * strandAlpha + particleCol;
  float alpha = clamp((strandAlpha + emberAlpha + 0.06) * topFade, 0.0, 0.92);

  fragColor = vec4(clamp(col, 0.0, 1.0) * alpha, alpha);
}
`;
