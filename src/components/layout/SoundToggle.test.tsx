import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { SoundToggle } from "./SoundToggle";
import * as soundEngine from "@/lib/audio/soundEngine";

describe("SoundToggle", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("toggles sound preference and exposes accessible state with data-nosound", () => {
    const playSpy = vi
      .spyOn(soundEngine, "playSound")
      .mockImplementation(() => {});

    render(<SoundToggle className="extra-sound-btn" />);
    const btn = screen.getByRole("button", { name: /mute sound effects/i });
    expect(btn).toHaveAttribute("data-nosound", "true");
    expect(btn).toHaveAttribute("data-cursor", "button");
    expect(btn).toHaveAttribute("aria-pressed", "true");
    expect(btn.className).toContain("extra-sound-btn");

    fireEvent.click(btn);
    expect(playSpy).toHaveBeenCalledWith("toggleOff");
    expect(soundEngine.isSoundEnabled()).toBe(false);
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(btn).toHaveAccessibleName(/unmute sound effects/i);

    fireEvent.click(btn);
    expect(playSpy).toHaveBeenCalledWith("toggleOn");
    expect(soundEngine.isSoundEnabled()).toBe(true);
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });

  it("hydrates from stored muted preference, syncs external changes, and cleans up listeners", () => {
    localStorage.setItem(soundEngine.SOUND_STORAGE_KEY, "false");
    const removeSpy = vi.spyOn(window, "removeEventListener");

    const { unmount } = render(<SoundToggle />);
    const btn = screen.getByRole("button", { name: /unmute sound effects/i });
    expect(btn).toHaveAttribute("aria-pressed", "false");

    act(() => {
      soundEngine.setSoundEnabled(true);
    });

    expect(
      screen.getByRole("button", { name: /mute sound effects/i }),
    ).toHaveAttribute("aria-pressed", "true");

    unmount();
    const removedEvents = removeSpy.mock.calls.map(([eventName]) => eventName);
    expect(removedEvents).toContain("sound-change");
    expect(removedEvents).toContain("storage");
  });
});
