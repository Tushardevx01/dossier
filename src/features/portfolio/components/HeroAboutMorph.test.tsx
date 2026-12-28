import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/font/local", () => ({
  default: () => ({
    className: "mock-font",
    variable: "--mock-font",
  }),
}));

import { AvatarMorph } from "./AvatarMorph";
import { AVATAR_FRAGMENT_SHADER } from "@/features/portfolio/gl/avatarShader";
import { LinkPreview } from "@/components/ui/LinkPreview";
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Button } from "@/components/ui/button";

interface MockAvatarWebGL2 {
  gl: WebGL2RenderingContext;
  uniform1fCalls: Map<string, number[]>;
  pixelStoreiCalls: Array<[number, number | boolean]>;
  texImage2DCount: number;
  drawArraysCount: number;
  deleteTextureSpy: ReturnType<typeof vi.fn>;
  deleteProgramSpy: ReturnType<typeof vi.fn>;
  deleteBufferSpy: ReturnType<typeof vi.fn>;
  deleteVertexArraySpy: ReturnType<typeof vi.fn>;
}

interface MockImageInstance {
  naturalWidth: number;
  naturalHeight: number;
  onload: null | (() => void);
  onerror: null | (() => void);
  decoding: string;
  src: string;
}

function installMockImage(): { getLatest: () => MockImageInstance | null } {
  const instances: MockImageInstance[] = [];
  class MockImage implements MockImageInstance {
    naturalWidth = 400;
    naturalHeight = 400;
    onload: null | (() => void) = null;
    onerror: null | (() => void) = null;
    decoding = "";
    src = "";
    constructor() {
      instances.push(this);
    }
  }
  Object.defineProperty(window, "Image", {
    configurable: true,
    writable: true,
    value: MockImage,
  });
  return {
    getLatest: () => instances.at(-1) ?? null,
  };
}

function createMockWebGL2(): MockAvatarWebGL2 {
  const uniformLocations = new Map<object, string>();
  const uniform1fCalls = new Map<string, number[]>();
  const pixelStoreiCalls: Array<[number, number | boolean]> = [];

  const deleteTextureSpy = vi.fn();
  const deleteProgramSpy = vi.fn();
  const deleteBufferSpy = vi.fn();
  const deleteVertexArraySpy = vi.fn();

  const tracker: MockAvatarWebGL2 = {
    gl: null as unknown as WebGL2RenderingContext,
    uniform1fCalls,
    pixelStoreiCalls,
    texImage2DCount: 0,
    drawArraysCount: 0,
    deleteTextureSpy,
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
    TEXTURE_2D: 0x0de1,
    TEXTURE0: 0x84c0,
    TEXTURE_WRAP_S: 0x2802,
    TEXTURE_WRAP_T: 0x2803,
    TEXTURE_MIN_FILTER: 0x2801,
    TEXTURE_MAG_FILTER: 0x2800,
    CLAMP_TO_EDGE: 0x812f,
    LINEAR: 0x2601,
    RGBA: 0x1908,
    UNSIGNED_BYTE: 0x1401,
    UNPACK_FLIP_Y_WEBGL: 0x9240,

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
    uniform1i: vi.fn(),
    uniform2f: vi.fn(),

    createTexture: vi.fn(() => ({ id: "texture" })),
    activeTexture: vi.fn(),
    bindTexture: vi.fn(),
    deleteTexture: deleteTextureSpy,
    pixelStorei: vi.fn((pname: number, param: number | boolean) => {
      pixelStoreiCalls.push([pname, param]);
    }),
    texParameteri: vi.fn(),
    texImage2D: vi.fn(() => {
      tracker.texImage2DCount += 1;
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

describe("AvatarMorph, LinkPreview, Hero & About", () => {
  const originalMatchMedia = window.matchMedia;
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalResizeObserver = globalThis.ResizeObserver;
  const originalImage = window.Image;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.add("dark");

    if (typeof globalThis.IntersectionObserver === "undefined") {
      globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
        root = null;
        rootMargin = "";
        thresholds = [];
      };
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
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
    Object.defineProperty(window, "Image", {
      configurable: true,
      writable: true,
      value: originalImage,
    });
  });

  it("renders AvatarMorph fallback image cleanly when WebGL2 is unavailable and toggles pressed state", () => {
    const spy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(null);

    render(
      <AvatarMorph
        src="/images/me.png"
        alt="Tushar portrait"
        width={160}
        height={160}
      />,
    );
    const btn = screen.getByRole("button", { name: /morph portrait/i });
    expect(screen.getByAltText("Tushar portrait")).toBeInTheDocument();
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(btn).toHaveAttribute("data-cursor", "zoom");
    expect(btn).toHaveAttribute("data-sound", "thwip");

    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "false");
    spy.mockRestore();
  });

  it("uploads portrait texture with UNPACK_FLIP_Y_WEBGL, drives u_morph, and disposes GL, RAF, and matchMedia listeners on unmount", () => {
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
      right: 320,
      bottom: 320,
      width: 320,
      height: 320,
      toJSON: () => ({}),
    });

    const addListenerSpy = vi.fn();
    const removeListenerSpy = vi.fn();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: addListenerSpy,
        removeEventListener: removeListenerSpy,
      })),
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

    const mockImage = installMockImage();

    const { unmount } = render(
      <AvatarMorph
        src="/images/me.png"
        alt="Tushar portrait"
        width={320}
        height={320}
      />,
    );

    const img = mockImage.getLatest();
    expect(img).not.toBeNull();
    act(() => {
      img?.onload?.();
    });

    expect(mock.pixelStoreiCalls).toContainEqual([
      mock.gl.UNPACK_FLIP_Y_WEBGL,
      true,
    ]);
    expect(mock.texImage2DCount).toBe(1);
    expect(mock.drawArraysCount).toBeGreaterThanOrEqual(1);
    expect(mock.uniform1fCalls.get("u_morph")?.at(-1)).toBe(0);

    const btn = screen.getByRole("button", { name: /morph portrait/i });
    act(() => {
      fireEvent.click(btn);
    });
    act(() => {
      for (let i = 1; i <= 12; i += 1) {
        const nextEntry = rafQueue.entries().next().value as
          [number, FrameRequestCallback] | undefined;
        if (!nextEntry) break;
        rafQueue.delete(nextEntry[0]);
        nextEntry[1](i * 32);
      }
    });

    const morphValues = mock.uniform1fCalls.get("u_morph") ?? [];
    expect(morphValues.at(-1)).toBeGreaterThan(0.2);

    unmount();
    expect(cancelRafSpy).toHaveBeenCalled();
    expect(mock.deleteTextureSpy).toHaveBeenCalledTimes(1);
    expect(mock.deleteProgramSpy).toHaveBeenCalledTimes(1);
    expect(mock.deleteBufferSpy).toHaveBeenCalledTimes(1);
    expect(mock.deleteVertexArraySpy).toHaveBeenCalledTimes(1);
    expect(addListenerSpy).toHaveBeenCalled();
    expect(removeListenerSpy).toHaveBeenCalled();
  });

  it("freezes AvatarMorph RAF under prefers-reduced-motion while still updating static morph state", () => {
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

    const mockImage = installMockImage();

    const rafSpy = vi.spyOn(window, "requestAnimationFrame");

    render(
      <AvatarMorph
        src="/images/me.png"
        alt="Tushar portrait"
        width={160}
        height={160}
      />,
    );

    act(() => {
      mockImage.getLatest()?.onload?.();
    });

    expect(rafSpy).not.toHaveBeenCalled();
    expect(mock.uniform1fCalls.get("u_morph")?.at(-1)).toBe(0);

    fireEvent.click(screen.getByRole("button", { name: /morph portrait/i }));
    expect(rafSpy).not.toHaveBeenCalled();
    expect(mock.uniform1fCalls.get("u_morph")?.at(-1)).toBe(1);
  });

  it("ignores touch pointerEnter/pointerLeave and falls back cleanly if gl.texImage2D throws", () => {
    const mock = createMockWebGL2();
    (mock.gl.texImage2D as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      () => {
        throw new DOMException("Tainted canvas", "SecurityError");
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      (id) => (id === "webgl2" ? mock.gl : null),
    );
    const mockImage = installMockImage();

    const { container } = render(
      <AvatarMorph
        src="/images/me.png"
        alt="Tushar portrait"
        width={160}
        height={160}
      />,
    );

    const canvas = container.querySelector("canvas")!;
    expect(() => {
      act(() => {
        mockImage.getLatest()?.onload?.();
      });
    }).not.toThrow();
    expect(canvas.className).toContain("opacity-0");

    const btn = screen.getByRole("button", { name: /morph portrait/i });
    const imgEl = screen.getByAltText("Tushar portrait");

    // Touch hover must be ignored
    fireEvent.pointerEnter(btn, { pointerType: "touch" });
    expect(imgEl.className).not.toContain("scale-[1.03]");

    // Mouse hover applies activeMorph fallback styling
    fireEvent.pointerEnter(btn, { pointerType: "mouse" });
    expect(imgEl.className).toContain("scale-[1.03]");

    fireEvent.pointerLeave(btn, { pointerType: "mouse" });
    expect(imgEl.className).not.toContain("scale-[1.03]");
  });

  it("renders LinkPreview gooey card details and external vs internal cursor hints", () => {
    const { container } = render(
      <>
        <LinkPreview
          href="https://example.com"
          title="AZMTH"
          subtitle="Full Stack Engineer"
          meta="2024–2026"
        >
          AZMTH
        </LinkPreview>
        <LinkPreview
          href="/#contact"
          title="Contact"
          subtitle="Direct Message"
          external={false}
        >
          Contact Link
        </LinkPreview>
      </>,
    );

    const extLink = screen.getByRole("link", { name: "AZMTH" });
    expect(extLink).toHaveAttribute("data-cursor", "external");
    expect(extLink).toHaveAttribute("target", "_blank");
    expect(extLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText("Full Stack Engineer")).toBeInTheDocument();
    expect(screen.getByText("2024–2026")).toBeInTheDocument();

    const intLink = screen.getByRole("link", { name: "Contact Link" });
    expect(intLink).toHaveAttribute("data-cursor", "link");
    expect(intLink).not.toHaveAttribute("target", "_blank");

    const gooeyLayer = container.querySelector('[style*="social-gooey"]');
    expect(gooeyLayer).toBeInTheDocument();
    expect(gooeyLayer?.getAttribute("style")).toContain("#social-gooey");
  });

  it("renders Button variants with semantic contrast and cursor attributes", () => {
    render(
      <>
        <Button>Primary Action</Button>
        <Button variant="hero">Secondary Action</Button>
      </>,
    );

    const primary = screen.getByRole("button", { name: /Primary Action/i });
    const secondary = screen.getByRole("button", { name: /Secondary Action/i });
    expect(primary).toHaveAttribute("data-cursor", "button");
    expect(secondary).toHaveAttribute("data-cursor", "button");
  });

  it("renders Hero staggered word-rise elements with theme variables and About callout + LinkPreviews", () => {
    Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const { container } = render(
      <>
        <Hero />
        <About />
      </>,
    );

    const wordSpans = container.querySelectorAll(".word-rise");
    expect(wordSpans.length).toBeGreaterThan(6);
    expect(wordSpans[1]).toHaveStyle({ "--word-delay": "16ms" });

    // No hardcoded dark-only bg-black or text-white classes in Hero or About
    expect(container.querySelector(".bg-black")).toBeNull();
    expect(container.querySelector('[class*="text-white"]')).toBeNull();

    const resumeLink = screen.getByRole("link", { name: /View Resume/i });
    expect(resumeLink).toHaveAttribute("data-cursor", "button");
    expect(resumeLink).toHaveClass("btn-primary");

    const workLink = screen.getByRole("link", { name: /Selected Work/i });
    expect(workLink).toHaveAttribute("data-cursor", "button");
    expect(workLink).toHaveClass("btn-outline-hero");

    expect(
      container.querySelector('[data-testid="hero-web-grid"]'),
    ).toBeInTheDocument();
    expect(container.querySelectorAll(".rise").length).toBeGreaterThan(0);

    expect(
      screen.getByRole("button", { name: /morph portrait/i }),
    ).toBeInTheDocument();
    const calloutText = screen.getByText(
      /friendly neighborhood systems engineer/i,
    );
    expect(calloutText).toBeInTheDocument();
    expect(calloutText.closest(".note-callout-fade")).not.toHaveStyle({
      opacity: "0",
    });
    expect(screen.getByText("AZMTH")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Kolkata, West Bengal/i }),
    ).toHaveAttribute("data-cursor", "external");
    expect(screen.getByRole("link", { name: /Get in touch/i })).toHaveAttribute(
      "data-cursor",
      "link",
    );
  });

  it("avoids GLSL ES 3.00 undefined pow() negative bases and inverted smoothstep() bounds in AVATAR_FRAGMENT_SHADER", () => {
    expect(AVATAR_FRAGMENT_SHADER).not.toMatch(/\bpow\s*\(/);
    expect(AVATAR_FRAGMENT_SHADER).not.toContain("smoothstep(1.0, 0.92");
    expect(AVATAR_FRAGMENT_SHADER).not.toContain(
      "smoothstep(dotRadius + 0.07, dotRadius - 0.07",
    );

    const numericSmoothsteps = AVATAR_FRAGMENT_SHADER.matchAll(
      /\bsmoothstep\s*\(\s*([-+]?\d*\.?\d+)\s*,\s*([-+]?\d*\.?\d+)\s*,/g,
    );
    for (const [, edge0, edge1] of numericSmoothsteps) {
      expect(Number(edge0)).toBeLessThan(Number(edge1));
    }
  });
});
