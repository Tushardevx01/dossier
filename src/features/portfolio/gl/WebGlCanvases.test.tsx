import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { applyTheme } from "@/lib/theme";
import { parseSkyPreset, SKY_FRAGMENT_SHADER, SKY_VERTEX_SHADER } from "./skyShader";
import { WEB_FRAGMENT_SHADER, WEB_VERTEX_SHADER } from "./webShader";
import {
  AVATAR_FRAGMENT_SHADER,
  AVATAR_VERTEX_SHADER,
} from "./avatarShader";
import { SkyBackdrop } from "./SkyBackdrop";
import { SpiderWebCanvas } from "./SpiderWebCanvas";
import { Signature } from "@/components/layout/Signature";

interface MockWebGL2Tracker {
  gl: WebGL2RenderingContext;
  uniform1fCalls: Map<string, number[]>;
  uniform2fCalls: Map<string, Array<[number, number]>>;
  uniform3fCalls: Map<string, Array<[number, number, number]>>;
  uniform4fvCalls: Map<string, Float32Array[]>;
  drawArraysCount: number;
  deleteProgramSpy: ReturnType<typeof vi.fn>;
  deleteBufferSpy: ReturnType<typeof vi.fn>;
  deleteVertexArraySpy: ReturnType<typeof vi.fn>;
}

function createMockWebGL2(): MockWebGL2Tracker {
  const uniformLocations = new Map<object, string>();
  const uniform1fCalls = new Map<string, number[]>();
  const uniform2fCalls = new Map<string, Array<[number, number]>>();
  const uniform3fCalls = new Map<string, Array<[number, number, number]>>();
  const uniform4fvCalls = new Map<string, Float32Array[]>();

  const deleteProgramSpy = vi.fn();
  const deleteBufferSpy = vi.fn();
  const deleteVertexArraySpy = vi.fn();

  const tracker: MockWebGL2Tracker = {
    gl: null as unknown as WebGL2RenderingContext,
    uniform1fCalls,
    uniform2fCalls,
    uniform3fCalls,
    uniform4fvCalls,
    drawArraysCount: 0,
    deleteProgramSpy,
    deleteBufferSpy,
    deleteVertexArraySpy,
  };

  const mockGl = {
    VERTEX_SHADER: 0x8b31,
    FRAGMENT_SHADER: 0x8b30,
    COMPILE_STATUS: 0x8b81,
    LINK_STATUS: 0x8b82,
    ARRAY_BUFFER: 0x8892,
    STATIC_DRAW: 0x88e4,
    FLOAT: 0x1406,
    TRIANGLE_STRIP: 0x0005,
    COLOR_BUFFER_BIT: 0x4000,

    createShader: vi.fn((type: number) => ({ type })),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => true),
    getShaderInfoLog: vi.fn(() => ""),
    deleteShader: vi.fn(),

    createProgram: vi.fn(() => ({ id: "program" })),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    getProgramInfoLog: vi.fn(() => ""),
    detachShader: vi.fn(),
    deleteProgram: deleteProgramSpy,
    useProgram: vi.fn(),

    createVertexArray: vi.fn(() => ({ id: "vao" })),
    bindVertexArray: vi.fn(),
    deleteVertexArray: deleteVertexArraySpy,

    createBuffer: vi.fn(() => ({ id: "buffer" })),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    deleteBuffer: deleteBufferSpy,

    getAttribLocation: vi.fn(() => 0),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),

    getUniformLocation: vi.fn((_program: unknown, name: string) => {
      const token = { name };
      uniformLocations.set(token, name);
      return token;
    }),
    uniform1f: vi.fn((loc: object | null, v: number) => {
      if (!loc) return;
      const name = uniformLocations.get(loc);
      if (!name) return;
      const arr = uniform1fCalls.get(name) ?? [];
      arr.push(v);
      uniform1fCalls.set(name, arr);
    }),
    uniform2f: vi.fn((loc: object | null, x: number, y: number) => {
      if (!loc) return;
      const name = uniformLocations.get(loc);
      if (!name) return;
      const arr = uniform2fCalls.get(name) ?? [];
      arr.push([x, y]);
      uniform2fCalls.set(name, arr);
    }),
    uniform3f: vi.fn((loc: object | null, x: number, y: number, z: number) => {
      if (!loc) return;
      const name = uniformLocations.get(loc);
      if (!name) return;
      const arr = uniform3fCalls.get(name) ?? [];
      arr.push([x, y, z]);
      uniform3fCalls.set(name, arr);
    }),
    uniform4fv: vi.fn((loc: object | null, data: Float32Array) => {
      if (!loc) return;
      const name = uniformLocations.get(loc);
      if (!name) return;
      const arr = uniform4fvCalls.get(name) ?? [];
      arr.push(new Float32Array(data));
      uniform4fvCalls.set(name, arr);
    }),

    viewport: vi.fn(),
    clearColor: vi.fn(),
    clear: vi.fn(),
    drawArrays: vi.fn(() => {
      tracker.drawArraysCount += 1;
    }),
  };

  tracker.gl = mockGl as unknown as WebGL2RenderingContext;
  return tracker;
}

describe("WebGL2 Canvases & Signature", () => {
  const originalMatchMedia = window.matchMedia;
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalResizeObserver = globalThis.ResizeObserver;
  const originalDevicePixelRatio = window.devicePixelRatio;
  const originalHiddenDescriptor = Object.getOwnPropertyDescriptor(
    Document.prototype,
    "hidden",
  );

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.add("dark");
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, "", "/");
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
    Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: originalIntersectionObserver,
    });
    Object.defineProperty(globalThis, "ResizeObserver", {
      configurable: true,
      writable: true,
      value: originalResizeObserver,
    });
    Object.defineProperty(window, "devicePixelRatio", {
      configurable: true,
      writable: true,
      value: originalDevicePixelRatio,
    });
    if (originalHiddenDescriptor) {
      Object.defineProperty(document, "hidden", originalHiddenDescriptor);
    } else {
      delete (document as unknown as { hidden?: boolean }).hidden;
    }
  });

  it("validates ?sky= query presets safely and rejects arbitrary values", () => {
    expect(parseSkyPreset("storm")).toBe("storm");
    expect(parseSkyPreset("rain")).toBe("rain");
    expect(parseSkyPreset("clear")).toBe("clear");
    expect(parseSkyPreset("partly")).toBe("partly");
    expect(parseSkyPreset("sunset")).toBe("sunset");
    expect(parseSkyPreset("<script>alert(1)</script>")).toBe("rain");
    expect(parseSkyPreset("invalid-preset", "clear")).toBe("clear");
    expect(parseSkyPreset(null)).toBe("rain");
    expect(parseSkyPreset(undefined)).toBe("rain");
  });

  it("renders SkyBackdrop and SpiderWebCanvas without crashing when WebGL2 getContext returns null", () => {
    const ctxSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(null);

    const { container } = render(
      <>
        <SkyBackdrop />
        <SpiderWebCanvas />
      </>,
    );

    expect(container.querySelectorAll("canvas")).toHaveLength(2);
    expect(container.querySelectorAll("[data-gl-fallback]")).toHaveLength(2);
    ctxSpy.mockRestore();
  });

  it("guards missing matchMedia, IntersectionObserver, and ResizeObserver cleanly", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    Object.defineProperty(globalThis, "ResizeObserver", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const ctxSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(null);

    expect(() =>
      render(
        <>
          <SkyBackdrop />
          <SpiderWebCanvas />
          <Signature />
        </>,
      ),
    ).not.toThrow();

    ctxSpy.mockRestore();
  });

  it("drives SkyBackdrop uniforms from ?sky= and theme changes, caps DPR at 2, pauses off-screen/hidden, and disposes WebGL resources", () => {
    const mock = createMockWebGL2();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      (id) => (id === "webgl2" ? mock.gl : null),
    );
    vi.spyOn(
      HTMLCanvasElement.prototype,
      "getBoundingClientRect",
    ).mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 1000,
      bottom: 352,
      width: 1000,
      height: 352,
      toJSON: () => ({}),
    });

    Object.defineProperty(window, "devicePixelRatio", {
      configurable: true,
      writable: true,
      value: 3,
    });

    let ioCallback: IntersectionObserverCallback | null = null;
    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    class MockIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        ioCallback = cb;
      }
      observe = observeSpy;
      unobserve = vi.fn();
      disconnect = disconnectSpy;
    }
    Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: MockIntersectionObserver,
    });

    const rafQueue = new Map<number, FrameRequestCallback>();
    let nextRafId = 1;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    });
    const cancelRafSpy = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation((id) => {
        rafQueue.delete(id);
      });

    window.history.replaceState(null, "", "/?sky=storm");

    const { container, unmount } = render(<SkyBackdrop />);
    const canvas = container.querySelector("canvas")!;

    // DPR capped at 2 (1000*2, 352*2)
    expect(canvas.width).toBe(2000);
    expect(canvas.height).toBe(704);

    // Storm preset & dark theme initial uniforms
    expect(mock.uniform1fCalls.get("u_storm")?.at(-1)).toBe(1);
    expect(mock.uniform1fCalls.get("u_light")?.at(-1)).toBe(0);
    expect(mock.drawArraysCount).toBeGreaterThanOrEqual(1);
    expect(rafQueue.size).toBe(1);

    // Pause when IntersectionObserver goes off-screen
    act(() => {
      ioCallback?.(
        [
          {
            isIntersecting: false,
            target: canvas,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });
    expect(cancelRafSpy).toHaveBeenCalled();
    expect(rafQueue.size).toBe(0);

    // Resume when back on-screen
    act(() => {
      ioCallback?.(
        [
          {
            isIntersecting: true,
            target: canvas,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });
    expect(rafQueue.size).toBe(1);

    // Switch theme to light & run next animation frame(s)
    act(() => {
      applyTheme("light");
      const firstCb = rafQueue.values().next().value;
      if (firstCb) {
        rafQueue.clear();
        firstCb(1000);
      }
      const secondCb = rafQueue.values().next().value;
      if (secondCb) {
        rafQueue.clear();
        secondCb(2000);
      }
    });
    const lightValues = mock.uniform1fCalls.get("u_light") ?? [];
    expect(lightValues.at(-1)).toBeGreaterThan(0);

    // Pause when document becomes hidden
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(rafQueue.size).toBe(0);

    unmount();
    expect(disconnectSpy).toHaveBeenCalled();
    expect(mock.deleteProgramSpy).toHaveBeenCalledTimes(1);
    expect(mock.deleteBufferSpy).toHaveBeenCalledTimes(1);
    expect(mock.deleteVertexArraySpy).toHaveBeenCalledTimes(1);
  });

  it("freezes RAF loop under prefers-reduced-motion: reduce while still rendering static frame", () => {
    const mock = createMockWebGL2();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      (id) => (id === "webgl2" ? mock.gl : null),
    );
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    const rafSpy = vi.spyOn(window, "requestAnimationFrame");

    render(
      <>
        <SkyBackdrop />
        <SpiderWebCanvas />
      </>,
    );

    expect(mock.drawArraysCount).toBe(2);
    expect(rafSpy).not.toHaveBeenCalled();
    expect(mock.uniform1fCalls.get("u_time")?.at(-1)).toBe(13.5);
  });

  it("avoids GLSL ES 3.00 undefined pow() calls and inverted smoothstep() bounds across all WebGL shaders", () => {
    const shaders = [
      { name: "WEB_FRAGMENT_SHADER", src: WEB_FRAGMENT_SHADER },
      { name: "WEB_VERTEX_SHADER", src: WEB_VERTEX_SHADER },
      { name: "SKY_FRAGMENT_SHADER", src: SKY_FRAGMENT_SHADER },
      { name: "SKY_VERTEX_SHADER", src: SKY_VERTEX_SHADER },
      { name: "AVATAR_FRAGMENT_SHADER", src: AVATAR_FRAGMENT_SHADER },
      { name: "AVATAR_VERTEX_SHADER", src: AVATAR_VERTEX_SHADER },
    ];

    for (const { name, src } of shaders) {
      expect(src, `${name} must not call pow()`).not.toMatch(/\bpow\s*\(/);
      expect(src, `${name} must not invert maxR smoothstep`).not.toContain(
        "smoothstep(maxR, maxR * 0.58",
      );
      expect(src, `${name} must not invert u_morph smoothstep`).not.toContain(
        "smoothstep(1.0, 0.92",
      );
      expect(src, `${name} must not invert dotRadius smoothstep`).not.toContain(
        "smoothstep(dotRadius + 0.07, dotRadius - 0.07",
      );

      const numericSmoothsteps = src.matchAll(
        /\bsmoothstep\s*\(\s*([-+]?\d*\.?\d+)\s*,\s*([-+]?\d*\.?\d+)\s*,/g,
      );
      for (const [, edge0, edge1] of numericSmoothsteps) {
        expect(
          Number(edge0),
          `${name}: smoothstep(${edge0}, ${edge1}) has edge0 >= edge1`,
        ).toBeLessThan(Number(edge1));
      }
    }
  });

  it("tracks pointer tension and last 4 click shockwave ripples in SpiderWebCanvas and cleans up", () => {
    const mock = createMockWebGL2();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      (id) => (id === "webgl2" ? mock.gl : null),
    );
    vi.spyOn(
      HTMLCanvasElement.prototype,
      "getBoundingClientRect",
    ).mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 800,
      bottom: 320,
      width: 800,
      height: 320,
      toJSON: () => ({}),
    });

    const rafQueue: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });

    const removeWindowSpy = vi.spyOn(window, "removeEventListener");

    const { unmount } = render(<SpiderWebCanvas />);

    act(() => {
      fireEvent.pointerMove(window, { clientX: 400, clientY: 160 });
      // Step several frames so smoothed pointer converges toward (0.5, 0.5)
      for (let frame = 1; frame <= 10; frame += 1) {
        const cb = rafQueue.shift();
        cb?.(frame * 16);
      }
    });

    const pointerCalls = mock.uniform3fCalls.get("u_pointer") ?? [];
    expect(pointerCalls.length).toBeGreaterThan(0);
    const lastPointer = pointerCalls.at(-1)!;
    expect(lastPointer[0]).toBeCloseTo(0.5, 1);
    expect(lastPointer[1]).toBeCloseTo(0.5, 1);
    expect(lastPointer[2]).toBeGreaterThan(0.5);

    act(() => {
      for (let i = 1; i <= 5; i += 1) {
        fireEvent.pointerDown(window, { clientX: i * 100, clientY: 80 });
      }
      const cb = rafQueue.shift();
      cb?.(200);
    });

    const rippleUniformKey = mock.uniform4fvCalls.has("u_ripples[0]")
      ? "u_ripples[0]"
      : "u_ripples";
    const rippleCalls = mock.uniform4fvCalls.get(rippleUniformKey) ?? [];
    expect(rippleCalls.length).toBeGreaterThan(0);
    const latestRipples = rippleCalls.at(-1)!;
    // Slot 0 should be overwritten by the 5th click (x = 500/800 = 0.625)
    expect(latestRipples[0]).toBeCloseTo(0.625, 2);
    expect(latestRipples[3]).toBeGreaterThan(0);

    unmount();
    expect(mock.deleteProgramSpy).toHaveBeenCalledTimes(1);
    expect(mock.deleteBufferSpy).toHaveBeenCalledTimes(1);
    const removedEvents = removeWindowSpy.mock.calls.map(([evt]) => evt);
    expect(removedEvents).toContain("pointermove");
    expect(removedEvents).toContain("pointerdown");
  });

  it("renders Signature SVG with accessible label and stroke-draw reveal", () => {
    let ioCallback: IntersectionObserverCallback | null = null;
    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();

    class MockSignatureIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        ioCallback = cb;
      }
      observe = observeSpy;
      unobserve = vi.fn();
      disconnect = disconnectSpy;
    }

    Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: MockSignatureIntersectionObserver,
    });

    const { container, unmount } = render(<Signature />);
    const svg = screen.getByLabelText(/Tushar Kanti Dey/i);
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveClass("rise");
    expect(observeSpy).toHaveBeenCalledWith(svg);

    const paths = Array.from(container.querySelectorAll("svg path"));
    expect(paths.length).toBeGreaterThanOrEqual(4);
    expect(paths[0]).toHaveAttribute("stroke-dashoffset", "100");

    act(() => {
      ioCallback?.(
        [
          {
            isIntersecting: true,
            target: svg,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });

    expect(svg).toHaveClass("is-in");
    expect(paths[0]).toHaveAttribute("stroke-dashoffset", "0");

    unmount();
    expect(disconnectSpy).toHaveBeenCalled();
  });

  it("reveals Signature when external UiSounds adds .is-in class and cleans up shader failures safely", async () => {
    class InertIntersectionObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
    Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: InertIntersectionObserver,
    });

    const failingMock = createMockWebGL2();
    (
      failingMock.gl.getShaderParameter as unknown as ReturnType<typeof vi.fn>
    ).mockReturnValue(false);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      (id) => (id === "webgl2" ? failingMock.gl : null),
    );

    const { container } = render(
      <>
        <SkyBackdrop />
        <Signature />
      </>,
    );

    expect(failingMock.gl.deleteShader).toHaveBeenCalled();
    const svg = screen.getByLabelText(/Tushar Kanti Dey/i);
    const paths = Array.from(container.querySelectorAll("svg path"));
    expect(paths[0]).toHaveAttribute("stroke-dashoffset", "100");

    await act(async () => {
      svg.classList.add("is-in");
      await Promise.resolve();
    });

    expect(paths[0]).toHaveAttribute("stroke-dashoffset", "0");
  });
});
