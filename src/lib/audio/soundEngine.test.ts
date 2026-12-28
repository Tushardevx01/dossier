import "@testing-library/jest-dom/vitest";
import { createElement, Fragment } from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import {
  SOUND_STORAGE_KEY,
  isSoundEnabled,
  setSoundEnabled,
  playSound,
  type SoundCue,
} from "./soundEngine";
import { UiSounds } from "@/components/layout/UiSounds";

describe("soundEngine & UiSounds", () => {
  const originalAudioContext = window.AudioContext;
  const originalIntersectionObserver = window.IntersectionObserver;
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      writable: true,
      value: originalAudioContext,
    });
    Object.defineProperty(window, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: originalIntersectionObserver,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("defaults sound to enabled and degrades cleanly when AudioContext is absent", () => {
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    expect(isSoundEnabled()).toBe(true);
    expect(() => playSound("thwip")).not.toThrow();
    setSoundEnabled(false);
    expect(isSoundEnabled()).toBe(false);
  });

  it("falls back to enabled when localStorage holds invalid values or throws SecurityError", () => {
    localStorage.setItem(SOUND_STORAGE_KEY, "sepia");
    expect(isSoundEnabled()).toBe(true);

    localStorage.setItem(SOUND_STORAGE_KEY, "");
    expect(isSoundEnabled()).toBe(true);

    localStorage.setItem(SOUND_STORAGE_KEY, "false");
    expect(isSoundEnabled()).toBe(false);

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });

    expect(isSoundEnabled()).toBe(true);
    expect(() => setSoundEnabled(false)).not.toThrow();
  });

  it("lazily initializes AudioContext master bus (lowpass 3200Hz, 0.5s reverb, compressor) and plays all cues", () => {
    const createParam = () => ({
      value: 0,
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
    });

    const connectSpy = vi.fn();
    const startSpy = vi.fn();
    const stopSpy = vi.fn();

    const filters: Array<{
      type: string;
      frequency: ReturnType<typeof createParam>;
    }> = [];
    const convolvers: Array<{ buffer: AudioBuffer | null }> = [];
    const compressors: Array<Record<string, unknown>> = [];
    const buffersCreated: Array<{
      channels: number;
      length: number;
      sampleRate: number;
    }> = [];

    class MockAudioContext {
      sampleRate = 48000;
      state = "running";
      destination = {};
      currentTime = 0;

      resume = vi.fn().mockResolvedValue(undefined);

      createGain() {
        return { gain: createParam(), connect: connectSpy };
      }

      createBiquadFilter() {
        const node = {
          type: "lowpass",
          frequency: createParam(),
          Q: createParam(),
          connect: connectSpy,
        };
        filters.push(node);
        return node;
      }

      createConvolver() {
        const node = {
          buffer: null as AudioBuffer | null,
          connect: connectSpy,
        };
        convolvers.push(node);
        return node;
      }

      createDynamicsCompressor() {
        const node = {
          threshold: createParam(),
          knee: createParam(),
          ratio: createParam(),
          attack: createParam(),
          release: createParam(),
          connect: connectSpy,
        };
        compressors.push(node);
        return node;
      }

      createBuffer(channels: number, length: number, sampleRate: number) {
        buffersCreated.push({ channels, length, sampleRate });
        const data = new Float32Array(length);
        return {
          numberOfChannels: channels,
          length,
          sampleRate,
          getChannelData: () => data,
        };
      }

      createOscillator() {
        return {
          type: "sine",
          frequency: createParam(),
          connect: connectSpy,
          start: startSpy,
          stop: stopSpy,
        };
      }

      createBufferSource() {
        return {
          buffer: null,
          connect: connectSpy,
          start: startSpy,
          stop: stopSpy,
        };
      }
    }

    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      writable: true,
      value: MockAudioContext,
    });

    const cues: SoundCue[] = [
      "tap",
      "toggleOn",
      "toggleOff",
      "open",
      "close",
      "tick",
      "thwip",
    ];

    for (const cue of cues) {
      expect(() => playSound(cue)).not.toThrow();
    }

    expect(
      filters.some((f) => f.type === "lowpass" && f.frequency.value === 3200),
    ).toBe(true);
    expect(convolvers).toHaveLength(1);
    expect(
      buffersCreated.some((b) => b.length === 24000 && b.sampleRate === 48000),
    ).toBe(true);
    expect(compressors).toHaveLength(1);
    expect(startSpy.mock.calls.length).toBeGreaterThanOrEqual(cues.length);

    setSoundEnabled(false);
    const startCountWhenMuted = startSpy.mock.calls.length;
    playSound("tap");
    expect(startSpy.mock.calls.length).toBe(startCountWhenMuted);
  });

  it("skips delegated click audio on elements inside [data-nosound] and plays custom cue on [data-sound]", () => {
    const spy = vi.fn();
    const { container } = render(
      createElement(
        Fragment,
        null,
        createElement(UiSounds, { onCue: spy }),
        createElement("button", { "data-sound": "thwip" }, "Shoot"),
        createElement("a", { href: "#work" }, "Work"),
        createElement(
          "div",
          { "data-nosound": "true" },
          createElement("button", null, "Muted Action"),
        ),
        createElement("p", null, "Plain text"),
      ),
    );

    fireEvent.click(container.querySelector("[data-sound='thwip']")!);
    expect(spy).toHaveBeenCalledWith("thwip");

    spy.mockClear();
    fireEvent.click(container.querySelector("a[href='#work']")!);
    expect(spy).toHaveBeenCalledWith("tap");

    spy.mockClear();
    fireEvent.click(container.querySelector("[data-nosound] button")!);
    expect(spy).not.toHaveBeenCalled();

    spy.mockClear();
    fireEvent.click(container.querySelector("p")!);
    expect(spy).not.toHaveBeenCalled();
  });

  it("marks .rise elements .is-in immediately when IntersectionObserver is missing or reduced motion is active", () => {
    Object.defineProperty(window, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const { container, unmount } = render(
      createElement(
        Fragment,
        null,
        createElement("div", { className: "rise" }),
        createElement(UiSounds, { onCue: vi.fn() }),
      ),
    );

    expect(container.querySelector(".rise")).toHaveClass("is-in");
    unmount();

    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    class MockIO {
      observe = observeSpy;
      unobserve = vi.fn();
      disconnect = disconnectSpy;
    }

    Object.defineProperty(window, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: MockIO,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    const reducedRender = render(
      createElement(
        Fragment,
        null,
        createElement("div", { className: "rise" }),
        createElement(UiSounds, { onCue: vi.fn() }),
      ),
    );

    expect(reducedRender.container.querySelector(".rise")).toHaveClass("is-in");
    expect(observeSpy).not.toHaveBeenCalled();
  });

  it("wires .rise elements with IntersectionObserver, suppresses audio before user gesture, plays after gesture, and cleans up on unmount", () => {
    let ioCallback: IntersectionObserverCallback | null = null;
    const observeSpy = vi.fn();
    const unobserveSpy = vi.fn();
    const disconnectSpy = vi.fn();

    class MockIO {
      constructor(cb: IntersectionObserverCallback) {
        ioCallback = cb;
      }
      observe = observeSpy;
      unobserve = unobserveSpy;
      disconnect = disconnectSpy;
    }

    Object.defineProperty(window, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: MockIO,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });

    const cueSpy = vi.fn();
    const removeListenerSpy = vi.spyOn(document, "removeEventListener");

    const { container, unmount } = render(
      createElement(
        Fragment,
        null,
        createElement("div", { className: "rise", "data-testid": "rise-1" }),
        createElement("div", { className: "rise", "data-testid": "rise-2" }),
        createElement(UiSounds, { onCue: cueSpy }),
      ),
    );

    const riseEl1 = container.querySelector('[data-testid="rise-1"]')!;
    const riseEl2 = container.querySelector('[data-testid="rise-2"]')!;
    expect(riseEl1).not.toHaveClass("is-in");
    expect(observeSpy).toHaveBeenCalledWith(riseEl1);
    expect(observeSpy).toHaveBeenCalledWith(riseEl2);

    // Pre-gesture intersection still reveals visually, but must NOT trigger AudioContext cues
    ioCallback!(
      [
        {
          isIntersecting: true,
          target: riseEl1,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    );

    expect(riseEl1).toHaveClass("is-in");
    expect(unobserveSpy).toHaveBeenCalledWith(riseEl1);
    expect(cueSpy).not.toHaveBeenCalled();

    // After first user gesture, subsequent reveal plays "open" cue cleanly
    fireEvent.pointerDown(document);
    ioCallback!(
      [
        {
          isIntersecting: true,
          target: riseEl2,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    );

    expect(riseEl2).toHaveClass("is-in");
    expect(unobserveSpy).toHaveBeenCalledWith(riseEl2);
    expect(cueSpy).toHaveBeenCalledWith("open");

    unmount();
    expect(disconnectSpy).toHaveBeenCalled();
    expect(removeListenerSpy).toHaveBeenCalledWith(
      "click",
      expect.any(Function),
    );
    expect(removeListenerSpy).toHaveBeenCalledWith(
      "pointerdown",
      expect.any(Function),
    );
    expect(removeListenerSpy).toHaveBeenCalledWith(
      "keydown",
      expect.any(Function),
    );
  });
});
