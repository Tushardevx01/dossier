import "@testing-library/jest-dom/vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AgentPlainTextModal } from "./AgentPlainTextModal";
import { SpiderCursor, type CursorVariant } from "./SpiderCursor";

function mockMatchMedia({
  finePointer,
  reducedMotion = false,
}: {
  finePointer: boolean;
  reducedMotion?: boolean;
}) {
  const listeners = new Map<string, Set<() => void>>();

  const impl = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes("reduced-motion")
      ? reducedMotion
      : query.includes("hover: hover") && query.includes("pointer: fine")
        ? finePointer
        : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn((event: string, cb: () => void) => {
      if (event !== "change") return;
      const set = listeners.get(query) ?? new Set();
      set.add(cb);
      listeners.set(query, set);
    }),
    removeEventListener: vi.fn((event: string, cb: () => void) => {
      if (event !== "change") return;
      listeners.get(query)?.delete(cb);
    }),
    dispatchEvent: vi.fn(),
  }));

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: impl,
  });

  return {
    impl,
    emitChange(queryMatch: string) {
      for (const [query, cbs] of listeners.entries()) {
        if (query.includes(queryMatch)) {
          cbs.forEach((cb) => cb());
        }
      }
    },
  };
}

function createMockWebGL2() {
  const deleteProgram = vi.fn();
  const deleteBuffer = vi.fn();
  const deleteVertexArray = vi.fn();
  const drawArrays = vi.fn();

  const gl = {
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
    deleteShader: vi.fn(),
    createProgram: vi.fn(() => ({ id: "cursor-rim" })),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    detachShader: vi.fn(),
    deleteProgram,
    useProgram: vi.fn(),
    createVertexArray: vi.fn(() => ({ id: "vao" })),
    bindVertexArray: vi.fn(),
    deleteVertexArray,
    createBuffer: vi.fn(() => ({ id: "buf" })),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    deleteBuffer,
    getAttribLocation: vi.fn(() => 0),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    getUniformLocation: vi.fn((_prog: unknown, name: string) => ({ name })),
    uniform1f: vi.fn(),
    uniform2f: vi.fn(),
    viewport: vi.fn(),
    clearColor: vi.fn(),
    clear: vi.fn(),
    drawArrays,
  } as unknown as WebGL2RenderingContext;

  return { gl, deleteProgram, deleteBuffer, deleteVertexArray, drawArrays };
}

describe("SpiderCursor & AgentPlainTextModal", () => {
  const originalMatchMedia = window.matchMedia;
  const originalMutationObserver = globalThis.MutationObserver;
  const originalClipboard = navigator.clipboard;

  beforeEach(() => {
    document.body.style.overflow = "";
    vi.restoreAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.style.overflow = "";
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
    Object.defineProperty(globalThis, "MutationObserver", {
      configurable: true,
      writable: true,
      value: originalMutationObserver,
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: originalClipboard,
    });
  });

  it("hides SpiderCursor under prefers-reduced-motion or coarse pointers", () => {
    mockMatchMedia({ finePointer: true, reducedMotion: true });
    const { container, unmount } = render(<SpiderCursor />);
    expect(container.querySelector("[data-spider-cursor]")).toBeNull();
    unmount();

    mockMatchMedia({ finePointer: false, reducedMotion: false });
    const coarse = render(<SpiderCursor />);
    expect(coarse.container.querySelector("[data-spider-cursor]")).toBeNull();
  });

  it("guards missing window.matchMedia and MutationObserver without throwing", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    Object.defineProperty(globalThis, "MutationObserver", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    expect(() => render(<SpiderCursor />)).not.toThrow();
    expect(document.querySelector("[data-spider-cursor]")).toBeNull();
  });

  it("suspends SpiderCursor when an open dialog modal is present on fine pointer desktops", () => {
    mockMatchMedia({ finePointer: true, reducedMotion: false });

    render(
      <>
        <div role="dialog" aria-modal="true" />
        <SpiderCursor />
      </>,
    );
    expect(document.querySelector("[data-spider-cursor]")).toBeNull();
  });

  it("suspends and cancels RAF dynamically when a dialog opens, reduced motion toggles, or touchstart fires", async () => {
    let reduced = false;
    const mq = mockMatchMedia({ finePointer: true, reducedMotion: false });
    mq.impl.mockImplementation((query: string) => ({
      matches: query.includes("reduced-motion")
        ? reduced
        : query.includes("hover: hover") && query.includes("pointer: fine"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    // Re-install tracking mock for media change verification
    const listeners = new Map<string, Set<() => void>>();
    mq.impl.mockImplementation((query: string) => ({
      matches: query.includes("reduced-motion")
        ? reduced
        : query.includes("hover: hover") && query.includes("pointer: fine"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((evt: string, cb: () => void) => {
        if (evt !== "change") return;
        const set = listeners.get(query) ?? new Set();
        set.add(cb);
        listeners.set(query, set);
      }),
      removeEventListener: vi.fn((evt: string, cb: () => void) => {
        if (evt !== "change") return;
        listeners.get(query)?.delete(cb);
      }),
      dispatchEvent: vi.fn(),
    }));

    const rafQueue = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      const id = nextId++;
      rafQueue.set(id, cb);
      return id;
    });
    const cancelSpy = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation((id) => {
        rafQueue.delete(id);
      });

    const { rerender, unmount } = render(<SpiderCursor />);
    expect(document.querySelector("[data-spider-cursor]")).toBeInTheDocument();

    act(() => {
      fireEvent.pointerMove(window, { clientX: 120, clientY: 160 });
    });
    expect(rafQueue.size).toBeGreaterThan(0);

    // Adding an open modal dynamically suspends cursor and cancels active RAF
    rerender(
      <>
        <dialog open />
        <SpiderCursor />
      </>,
    );
    await waitFor(() => {
      expect(document.querySelector("[data-spider-cursor]")).toBeNull();
    });
    expect(cancelSpy).toHaveBeenCalled();

    // Closing modal restores cursor, then touchstart suspends it again
    rerender(<SpiderCursor />);
    await waitFor(() => {
      expect(
        document.querySelector("[data-spider-cursor]"),
      ).toBeInTheDocument();
    });

    act(() => {
      fireEvent.pointerMove(window, { clientX: 200, clientY: 220 });
      fireEvent.touchStart(window);
    });
    expect(document.querySelector("[data-spider-cursor]")).toBeNull();

    // Also verify dynamic reduced-motion toggle hides cursor
    rerender(<SpiderCursor />);
    act(() => {
      reduced = true;
      for (const [query, cbs] of listeners.entries()) {
        if (query.includes("reduced-motion")) {
          cbs.forEach((cb) => cb());
        }
      }
    });
    expect(document.querySelector("[data-spider-cursor]")).toBeNull();

    unmount();
  });

  it("morphs across [data-cursor] and semantic fallback targets with exact spec dimensions and cleans up listeners", () => {
    mockMatchMedia({ finePointer: true, reducedMotion: false });
    const removeWindowSpy = vi.spyOn(window, "removeEventListener");

    const variants: Array<{
      variant: CursorVariant;
      width: string;
      height: string;
    }> = [
      { variant: "dot", width: "22px", height: "22px" },
      { variant: "button", width: "40px", height: "40px" },
      { variant: "link", width: "48px", height: "48px" },
      { variant: "external", width: "48px", height: "48px" },
      { variant: "zoom", width: "52px", height: "52px" },
      { variant: "close", width: "52px", height: "52px" },
      { variant: "text", width: "2.5px", height: "22px" },
    ];

    const { unmount } = render(
      <>
        <SpiderCursor />
        {variants.map(({ variant }) => (
          <div
            key={variant}
            data-testid={`target-${variant}`}
            data-cursor={variant}
          >
            {variant}
          </div>
        ))}
        <input data-testid="implicit-input" type="text" aria-label="Name" />
        <a data-testid="implicit-link" href="/engineering-notes">
          Notes
        </a>
        <a
          data-testid="implicit-external"
          href="https://github.com/tushardevx01"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
        <button data-testid="implicit-button" type="button">
          Action
        </button>
      </>,
    );

    const cursor = document.querySelector("[data-spider-cursor]");
    expect(cursor).toBeInTheDocument();

    for (const { variant, width, height } of variants) {
      const target = screen.getByTestId(`target-${variant}`);
      act(() => {
        fireEvent.pointerMove(target, { clientX: 100, clientY: 100 });
      });
      expect(cursor).toHaveAttribute("data-variant", variant);
      const lens = cursor?.querySelector("[data-spider-cursor-lens]") as
        HTMLElement | undefined;
      expect(lens?.style.width).toBe(width);
      expect(lens?.style.height).toBe(height);
    }

    // Verify semantic fallbacks
    act(() => {
      fireEvent.pointerMove(screen.getByTestId("implicit-input"), {
        clientX: 50,
        clientY: 50,
      });
    });
    expect(cursor).toHaveAttribute("data-variant", "text");

    act(() => {
      fireEvent.pointerMove(screen.getByTestId("implicit-link"), {
        clientX: 60,
        clientY: 60,
      });
    });
    expect(cursor).toHaveAttribute("data-variant", "link");

    act(() => {
      fireEvent.pointerMove(screen.getByTestId("implicit-external"), {
        clientX: 70,
        clientY: 70,
      });
    });
    expect(cursor).toHaveAttribute("data-variant", "external");

    act(() => {
      fireEvent.pointerMove(screen.getByTestId("implicit-button"), {
        clientX: 80,
        clientY: 80,
      });
    });
    expect(cursor).toHaveAttribute("data-variant", "button");

    // Origin prefix spoof must be classified as external via URL().origin comparison
    const spoofedLink = document.createElement("a");
    spoofedLink.href = `${window.location.origin}.evil.com/phish`;
    spoofedLink.textContent = "Spoof";
    document.body.appendChild(spoofedLink);
    act(() => {
      fireEvent.pointerMove(spoofedLink, { clientX: 90, clientY: 90 });
    });
    expect(cursor).toHaveAttribute("data-variant", "external");
    spoofedLink.remove();

    unmount();
    const removed = removeWindowSpy.mock.calls.map(([evt]) => evt);
    expect(removed).toContain("pointermove");
    expect(removed).toContain("touchstart");
  });

  it("preserves WebGL2 specular rim canvas across text/dot morphs and disposes GPU resources on unmount", () => {
    mockMatchMedia({ finePointer: true, reducedMotion: false });
    const mockGl = createMockWebGL2();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      (id) => (id === "webgl2" ? mockGl.gl : null),
    );

    const rafQueue: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });

    const { unmount } = render(
      <>
        <SpiderCursor />
        <div data-testid="text-zone" data-cursor="text">
          input
        </div>
        <div data-testid="dot-zone" data-cursor="dot">
          dot
        </div>
      </>,
    );

    const initialCanvas = document.querySelector("[data-spider-cursor] canvas");
    expect(initialCanvas).toBeInTheDocument();

    act(() => {
      fireEvent.pointerMove(screen.getByTestId("text-zone"), {
        clientX: 120,
        clientY: 140,
      });
      const cb = rafQueue.shift();
      cb?.(16);
    });

    // Canvas stays mounted (hidden optically) so WebGL2 context is preserved
    expect(document.querySelector("[data-spider-cursor] canvas")).toBe(
      initialCanvas,
    );

    act(() => {
      fireEvent.pointerMove(screen.getByTestId("dot-zone"), {
        clientX: 220,
        clientY: 240,
      });
      const cb = rafQueue.shift();
      cb?.(32);
    });

    expect(mockGl.drawArrays).toHaveBeenCalled();

    unmount();
    expect(mockGl.deleteProgram).toHaveBeenCalledTimes(1);
    expect(mockGl.deleteBuffer).toHaveBeenCalledTimes(1);
    expect(mockGl.deleteVertexArray).toHaveBeenCalledTimes(1);
  });

  it("fetches /agent.md safely without dangerouslySetInnerHTML, copies text, and closes on Escape", async () => {
    const payload =
      "# Agent Manifest\nTushar Kanti Dey\n<script>alert(1)</script>";
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(payload, { status: 200 }));
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: { writeText },
    });
    const onClose = vi.fn();

    render(<AgentPlainTextModal open={true} onClose={onClose} />);

    await waitFor(() =>
      expect(screen.getByText(/# Agent Manifest/)).toBeInTheDocument(),
    );
    expect(fetchSpy).toHaveBeenCalledWith(
      "/agent.md",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );

    const pre = document.querySelector("pre");
    expect(pre).toBeInTheDocument();
    expect(pre?.querySelector("script")).toBeNull();
    expect(pre?.textContent).toContain("<script>alert(1)</script>");

    expect(screen.getByRole("link", { name: /llms\.txt/i })).toHaveAttribute(
      "href",
      "/llms.txt",
    );
    expect(screen.getByRole("link", { name: /agent\.md/i })).toHaveAttribute(
      "href",
      "/agent.md",
    );

    fireEvent.click(screen.getByRole("button", { name: /copy/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(payload));
    expect(screen.getByRole("button", { name: /copied/i })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes AgentPlainTextModal on backdrop/close button, traps Tab focus, restores focus, and aborts on unmount", async () => {
    let capturedSignal: AbortSignal | undefined;
    vi.spyOn(globalThis, "fetch").mockImplementation((_url, init) => {
      capturedSignal = init?.signal ?? undefined;
      return new Promise(() => {
        // intentionally pending to verify AbortController abort on unmount
      });
    });

    const onClose = vi.fn();
    const { rerender, unmount } = render(
      <>
        <button data-testid="trigger" type="button">
          Open Agent
        </button>
        <AgentPlainTextModal open={false} onClose={onClose} />
      </>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();

    const trigger = screen.getByTestId("trigger");
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    rerender(
      <>
        <button data-testid="trigger" type="button">
          Open Agent
        </button>
        <AgentPlainTextModal open={true} onClose={onClose} />
      </>,
    );
    const dialog = screen.getByRole("dialog", {
      name: /agent plain-text profile/i,
    });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(document.body.style.overflow).toBe("hidden");

    const closeBtn = screen.getByRole("button", { name: /close/i });
    expect(document.activeElement).toBe(closeBtn);

    // Tab wraps cleanly from last element (close button) to first focusable (/agent.md link)
    fireEvent.keyDown(document, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Clicking inside dialog panel does not trigger backdrop close
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();

    // Clicking backdrop dismisses
    const backdrop = dialog.parentElement as HTMLElement;
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);

    // Clicking close button dismisses
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(2);

    // Closing restores focus to trigger and body overflow
    rerender(
      <>
        <button data-testid="trigger" type="button">
          Open Agent
        </button>
        <AgentPlainTextModal open={false} onClose={onClose} />
      </>,
    );
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe("");

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });

  it("handles /agent.md fetch errors and missing navigator.clipboard cleanly", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("Not Found", { status: 404 }))
      .mockResolvedValueOnce(new Response("# Recovered", { status: 200 }));

    render(<AgentPlainTextModal open={true} onClose={vi.fn()} />);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        /unable to load \/agent\.md/i,
      ),
    );

    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    await waitFor(() =>
      expect(screen.getByText("# Recovered")).toBeInTheDocument(),
    );
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    expect(() =>
      fireEvent.click(screen.getByRole("button", { name: /copy/i })),
    ).not.toThrow();
  });

  it("ignores delayed clipboard resolution after AgentPlainTextModal closes or unmounts", async () => {
    let resolveClipboard!: () => void;
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveClipboard = resolve;
        }),
    );
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: { writeText },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("# Manifest", { status: 200 }),
    );
    const setTimeoutSpy = vi.spyOn(window, "setTimeout");

    const { rerender } = render(
      <AgentPlainTextModal open={true} onClose={vi.fn()} />,
    );
    await waitFor(() =>
      expect(screen.getByText("# Manifest")).toBeInTheDocument(),
    );

    setTimeoutSpy.mockClear();
    fireEvent.click(screen.getByRole("button", { name: /copy/i }));
    rerender(<AgentPlainTextModal open={false} onClose={vi.fn()} />);

    await act(async () => {
      resolveClipboard();
      await Promise.resolve();
    });

    expect(setTimeoutSpy).not.toHaveBeenCalled();
  });
});
