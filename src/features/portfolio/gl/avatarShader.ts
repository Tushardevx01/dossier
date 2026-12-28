import { FULLSCREEN_QUAD_VERTEX_SHADER } from "./webgl";

export const AVATAR_VERTEX_SHADER = FULLSCREEN_QUAD_VERTEX_SHADER;

export const AVATAR_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_tex;
uniform float u_morph;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_texSize;
uniform float u_light;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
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
    p = rot * p * 2.03 + vec2(11.3, 5.7);
    amp *= 0.5;
  }
  return value;
}

vec2 computeCoverUv(vec2 uv, vec2 res, vec2 texSize) {
  float canvasAspect = res.x / max(res.y, 1.0);
  float imageAspect = texSize.x / max(texSize.y, 1.0);
  vec2 scale = canvasAspect > imageAspect
    ? vec2(1.0, imageAspect / canvasAspect)
    : vec2(canvasAspect / imageAspect, 1.0);
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  vec2 coverUv = clamp(computeCoverUv(v_uv, u_resolution, u_texSize), 0.001, 0.999);
  vec3 baseCol = texture(u_tex, coverUv).rgb;

  // Radial FBM symbiote burn mask
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
  float r = length(p);
  float n = fbm(p * 5.2 + vec2(u_time * 0.22, -u_time * 0.16));
  float wave = r * 0.78 + (n - 0.5) * 0.34;
  float edge = mix(-0.32, 1.12, u_morph);
  float mask = (1.0 - smoothstep(edge - 0.09, edge + 0.09, wave)) * smoothstep(0.0, 0.04, u_morph);
  mask = mix(mask, 1.0, smoothstep(0.95, 1.0, u_morph));

  float rimDist = (wave - edge) / 0.045;
  float rim = exp(-(rimDist * rimDist)) *
    smoothstep(0.0, 0.08, u_morph) *
    (1.0 - smoothstep(0.92, 1.0, u_morph));

  // Spider-Verse comic halftone + #ec1d43 crimson / #297ef5 cobalt chromatic split
  vec2 split = vec2(0.0085, 0.0025) * (0.75 + 0.25 * sin(u_time * 1.4));
  float chR = texture(u_tex, clamp(coverUv + split, 0.001, 0.999)).r;
  float chG = texture(u_tex, coverUv).g;
  float chB = texture(u_tex, clamp(coverUv - split, 0.001, 0.999)).b;
  vec3 splitRgb = vec3(chR, chG, chB);

  float lum = dot(splitRgb, vec3(0.299, 0.587, 0.114));
  vec2 texel = 1.25 / max(u_texSize, vec2(1.0));
  float lumR = dot(texture(u_tex, clamp(coverUv + vec2(texel.x, 0.0), 0.001, 0.999)).rgb, vec3(0.299, 0.587, 0.114));
  float lumU = dot(texture(u_tex, clamp(coverUv + vec2(0.0, texel.y), 0.001, 0.999)).rgb, vec3(0.299, 0.587, 0.114));
  float edgeInk = smoothstep(0.04, 0.16, length(vec2(lumR - lum, lumU - lum)));

  // 45-degree rotated Ben-Day dot screen
  mat2 rot45 = mat2(0.7071, -0.7071, 0.7071, 0.7071);
  vec2 dotCell = fract((rot45 * gl_FragCoord.xy) / 6.2) - 0.5;
  float dotRadius = mix(0.42, 0.10, lum);
  float dotMask = 1.0 - smoothstep(dotRadius - 0.07, dotRadius + 0.07, length(dotCell));

  vec3 inkCol = mix(vec3(0.045, 0.048, 0.09), vec3(0.085, 0.088, 0.135), u_light);
  vec3 crimson = vec3(0.925, 0.114, 0.263); // #ec1d43
  vec3 cobalt = vec3(0.161, 0.494, 0.961);  // #297ef5
  vec3 cyanPop = vec3(0.15, 0.85, 0.98);

  vec3 comicTone = mix(cobalt * 0.72, crimson, smoothstep(0.26, 0.64, lum));
  comicTone = mix(comicTone, mix(splitRgb * 1.15, vec3(0.97, 0.95, 0.93), 0.28), smoothstep(0.62, 0.90, lum));

  vec3 morphCol = mix(comicTone, inkCol, dotMask * mix(0.68, 0.35, lum));
  morphCol = mix(morphCol, inkCol, edgeInk * 0.82);
  morphCol += vec3(chR - lum, 0.0, chB - lum) * 0.55;
  morphCol += mix(crimson, cyanPop, v_uv.x) * (1.0 - lum) * 0.12;

  vec3 rimCol = mix(crimson, cobalt, 0.5 + 0.5 * sin(u_time * 2.5 + v_uv.y * 6.0));
  vec3 finalCol = mix(baseCol, clamp(morphCol, 0.0, 1.0), mask) + rimCol * rim * 0.95;

  fragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
}
`;
