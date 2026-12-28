"use client";

import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  type ThemeMode,
  readStoredTheme,
} from "@/lib/theme";

export const FULLSCREEN_QUAD_VERTEX_SHADER = `#version 300 es
in vec2 a_position;
out vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const MAX_CANVAS_DPR = 2;

export interface QuadProgramResources {
  program: WebGLProgram;
  draw: (width: number, height: number) => void;
  getUniform: (name: string) => WebGLUniformLocation | null;
  dispose: () => void;
}

export interface ManagedQuadShaderOptions {
  canvas: HTMLCanvasElement;
  vertexSource: string;
  fragmentSource: string;
  uniformNames?: readonly string[];
  staticTime?: number;
  onRender: (ctx: {
    gl: WebGL2RenderingContext;
    elapsedTime: number;
    dt: number;
    width: number;
    height: number;
    light: number;
    getUniform: (name: string) => WebGLUniformLocation | null;
  }) => void;
}

export interface ManagedQuadShaderController {
  supported: boolean;
  redraw: () => void;
  getElapsedTime: () => number;
  dispose: () => void;
}

/**
 * Safely returns whether the user prefers reduced motion without throwing in
 * SSR or minimal jsdom environments lacking `window.matchMedia`.
 */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Subscribes to changes in `(prefers-reduced-motion: reduce)`.
 */
export function subscribeReducedMotion(
  onChange: (reduced: boolean) => void,
): () => void {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return () => {};
  }

  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (typeof mediaQuery.addEventListener !== "function") {
    return () => {};
  }

  const handleChange = (event: MediaQueryListEvent) => {
    onChange(event.matches);
  };
  mediaQuery.addEventListener("change", handleChange);
  return () => mediaQuery.removeEventListener("change", handleChange);
}

/**
 * Returns whether the document is currently hidden in the background.
 */
export function isDocumentHidden(): boolean {
  return (
    typeof document !== "undefined" &&
    (document.hidden === true || document.visibilityState === "hidden")
  );
}

/**
 * Observes viewport intersection of `element`, falling back to `true` when
 * `IntersectionObserver` is unavailable.
 */
export function observeElementVisibility(
  element: Element,
  onChange: (visible: boolean) => void,
): () => void {
  if (typeof IntersectionObserver !== "function") {
    onChange(true);
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === element) {
          onChange(entry.isIntersecting);
        }
      }
    },
    { threshold: 0.01 },
  );

  observer.observe(element);
  return () => observer.disconnect();
}

/**
 * Observes layout resize of `element` using `ResizeObserver` when available,
 * plus `window` resize fallback.
 */
export function observeElementResize(
  element: Element,
  onResize: () => void,
): () => void {
  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(() => {
      onResize();
    });
    resizeObserver.observe(element);
  }

  if (typeof window !== "undefined") {
    window.addEventListener("resize", onResize, { passive: true });
  }

  return () => {
    resizeObserver?.disconnect();
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", onResize);
    }
  };
}

/**
 * Subscribes to active dark/light theme changes across `"theme-change"`,
 * cross-tab `"storage"`, and `html.dark` class mutations.
 */
export function subscribeThemeLight(
  onChange: (isLight: boolean) => void,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleThemeEvent = (event: Event) => {
    const detail = (event as CustomEvent<{ theme?: ThemeMode }>).detail;
    if (detail?.theme === "light" || detail?.theme === "dark") {
      onChange(detail.theme === "light");
      return;
    }
    onChange(readStoredTheme() === "light");
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      onChange(readStoredTheme() === "light");
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, handleThemeEvent);
  window.addEventListener("storage", handleStorage);

  let mutationObserver: MutationObserver | null = null;
  if (
    typeof MutationObserver === "function" &&
    typeof document !== "undefined" &&
    document.documentElement
  ) {
    mutationObserver = new MutationObserver(() => {
      onChange(!document.documentElement.classList.contains("dark"));
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, handleThemeEvent);
    window.removeEventListener("storage", handleStorage);
    mutationObserver?.disconnect();
  };
}

/**
 * Acquires a premultiplied WebGL2 context or returns `null` cleanly.
 */
export function getWebGL2Context(
  canvas: HTMLCanvasElement,
): WebGL2RenderingContext | null {
  try {
    const ctx = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    if (!ctx) {
      return null;
    }
    const candidate = ctx as Partial<WebGL2RenderingContext>;
    if (
      typeof candidate.createShader !== "function" ||
      typeof candidate.createProgram !== "function"
    ) {
      return null;
    }
    return ctx as WebGL2RenderingContext;
  } catch {
    return null;
  }
}

/**
 * Compiles a GLSL shader, deleting and returning `null` if compilation fails.
 */
export function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Links a WebGL2 full-screen quad program and returns draw + cleanup helpers.
 */
export function createQuadProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
): QuadProgramResources | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  if (!vertexShader) {
    return null;
  }

  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!fragmentShader) {
    gl.deleteShader(vertexShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.detachShader(program, vertexShader);
  gl.detachShader(program, fragmentShader);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  if (!buffer) {
    if (vao) gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    return null;
  }

  if (vao) {
    gl.bindVertexArray(vao);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const posLoc = gl.getAttribLocation(program, "a_position");
  if (posLoc >= 0) {
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
  }

  if (vao) {
    gl.bindVertexArray(null);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  const uniformCache = new Map<string, WebGLUniformLocation | null>();

  const getUniform = (name: string): WebGLUniformLocation | null => {
    if (uniformCache.has(name)) {
      return uniformCache.get(name) ?? null;
    }
    const loc =
      gl.getUniformLocation(program, name) ??
      (name.endsWith("[0]")
        ? gl.getUniformLocation(program, name.slice(0, -3))
        : null);
    uniformCache.set(name, loc);
    return loc;
  };

  const draw = (width: number, height: number) => {
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    if (vao) {
      gl.bindVertexArray(vao);
    } else {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (posLoc >= 0) {
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      }
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (vao) {
      gl.bindVertexArray(null);
    }
  };

  const dispose = () => {
    uniformCache.clear();
    if (vao) {
      gl.bindVertexArray(null);
      gl.deleteVertexArray(vao);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.deleteBuffer(buffer);
    gl.useProgram(null);
    gl.deleteProgram(program);
  };

  return { program, draw, getUniform, dispose };
}

/**
 * Sizes the canvas backing store cleanly with `devicePixelRatio` capped at `maxDpr`.
 */
export function resizeCanvasToDisplaySize(
  canvas: HTMLCanvasElement,
  maxDpr: number = MAX_CANVAS_DPR,
): { width: number; height: number; dpr: number } {
  const rawDpr =
    typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const dpr = Math.min(Math.max(rawDpr, 1), maxDpr);

  const rect = canvas.getBoundingClientRect();
  const cssWidth = rect.width || canvas.clientWidth || 300;
  const cssHeight = rect.height || canvas.clientHeight || 150;

  const width = Math.max(1, Math.round(cssWidth * dpr));
  const height = Math.max(1, Math.round(cssHeight * dpr));

  if (canvas.width !== width) {
    canvas.width = width;
  }
  if (canvas.height !== height) {
    canvas.height = height;
  }

  return { width, height, dpr };
}

/**
 * Coordinates WebGL2 quad rendering, DPR capping, visibility/intersection/reduced-motion
 * pausing, smooth theme interpolation, and complete GPU/listener disposal.
 */
export function mountManagedQuadShader({
  canvas,
  vertexSource,
  fragmentSource,
  uniformNames = [],
  staticTime = 13.5,
  onRender,
}: ManagedQuadShaderOptions): ManagedQuadShaderController {
  const gl = getWebGL2Context(canvas);
  if (!gl) {
    return {
      supported: false,
      redraw: () => {},
      getElapsedTime: () => 0,
      dispose: () => {},
    };
  }

  const quad = createQuadProgram(gl, vertexSource, fragmentSource);
  if (!quad) {
    return {
      supported: false,
      redraw: () => {},
      getElapsedTime: () => 0,
      dispose: () => {},
    };
  }

  // Warm shared and custom uniform locations once.
  quad.getUniform("u_time");
  quad.getUniform("u_resolution");
  quad.getUniform("u_light");
  for (const name of uniformNames) {
    quad.getUniform(name);
  }

  let disposed = false;
  let rafId: number | null = null;
  let isVisible = true;
  let isHidden = isDocumentHidden();
  let isReduced = prefersReducedMotion();
  let lightTarget = readStoredTheme() === "light" ? 1 : 0;
  let lightCurrent = lightTarget;
  let elapsedTime = isReduced ? staticTime : 0;
  let lastTimestamp: number | null = null;
  let dimensions = resizeCanvasToDisplaySize(canvas, MAX_CANVAS_DPR);

  const renderFrame = (dt: number) => {
    if (disposed) return;

    if (isReduced) {
      lightCurrent = lightTarget;
    } else if (Math.abs(lightTarget - lightCurrent) > 0.001) {
      lightCurrent += (lightTarget - lightCurrent) * Math.min(1, dt * 6);
    } else {
      lightCurrent = lightTarget;
    }

    gl.useProgram(quad.program);
    const timeLoc = quad.getUniform("u_time");
    if (timeLoc) gl.uniform1f(timeLoc, elapsedTime);
    const resLoc = quad.getUniform("u_resolution");
    if (resLoc) gl.uniform2f(resLoc, dimensions.width, dimensions.height);
    const lightLoc = quad.getUniform("u_light");
    if (lightLoc) gl.uniform1f(lightLoc, lightCurrent);

    onRender({
      gl,
      elapsedTime,
      dt,
      width: dimensions.width,
      height: dimensions.height,
      light: lightCurrent,
      getUniform: quad.getUniform,
    });

    quad.draw(dimensions.width, dimensions.height);
  };

  const stopLoop = () => {
    if (rafId !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTimestamp = null;
  };

  const tick = (timestamp: number) => {
    rafId = null;
    if (disposed || !isVisible || isHidden || isReduced) {
      lastTimestamp = null;
      return;
    }

    const dt =
      lastTimestamp === null
        ? 0.016
        : Math.max(0.001, Math.min((timestamp - lastTimestamp) / 1000, 0.1));
    lastTimestamp = timestamp;
    elapsedTime += dt;

    renderFrame(dt);

    if (!disposed && isVisible && !isHidden && !isReduced) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const syncLoop = () => {
    if (disposed) return;
    if (isVisible && !isHidden && !isReduced) {
      if (rafId === null && typeof window !== "undefined") {
        lastTimestamp = null;
        rafId = window.requestAnimationFrame(tick);
      }
    } else {
      stopLoop();
    }
  };

  const redraw = () => {
    if (disposed) return;
    dimensions = resizeCanvasToDisplaySize(canvas, MAX_CANVAS_DPR);
    renderFrame(0.016);
  };

  const unsubVisibility = observeElementVisibility(canvas, (visible) => {
    isVisible = visible;
    syncLoop();
  });

  const unsubResize = observeElementResize(canvas, () => {
    dimensions = resizeCanvasToDisplaySize(canvas, MAX_CANVAS_DPR);
    if (!isVisible || isHidden || isReduced || rafId === null) {
      renderFrame(0.016);
    }
  });

  const unsubReduced = subscribeReducedMotion((reduced) => {
    isReduced = reduced;
    if (reduced) {
      lightCurrent = lightTarget;
      stopLoop();
      renderFrame(0.016);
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

  const unsubTheme = subscribeThemeLight((isLight) => {
    lightTarget = isLight ? 1 : 0;
    if (isReduced || !isVisible || isHidden) {
      lightCurrent = lightTarget;
      renderFrame(0.016);
    }
  });

  // Render initial frame immediately and start RAF loop if active.
  renderFrame(0.016);
  syncLoop();

  return {
    supported: true,
    redraw,
    getElapsedTime: () => elapsedTime,
    dispose: () => {
      disposed = true;
      stopLoop();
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
      quad.dispose();
    },
  };
}
