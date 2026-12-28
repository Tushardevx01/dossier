import "@testing-library/jest-dom/vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let mockPathname: string | null = "/";
const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("next/font/local", () => ({
  default: () => ({
    className: "mock-font",
    variable: "--mock-font",
  }),
}));

vi.mock("@/components/content/PrismHighlighter", () => ({
  PrismHighlighter: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

import { selfData } from "@/config/profile";
import { applyTheme } from "@/lib/theme";
import { Navbar } from "./Navbar";
import { UtilityControls } from "./UtilityControls";
import { SiteBackBar } from "./SiteBackBar";
import { SpideyStatusPill } from "./SpideyStatusPill";
import { Footer } from "./Footer";
import { SiteShell } from "./SiteShell";
import { HomePageShell } from "@/features/portfolio/components/HomePageShell";
import { ArticlePage } from "@/features/engineering-notes/components/ArticlePage";
import type { ArticlePost } from "@/features/engineering-notes/types/article";
import GlobalNotFound from "@/app/global-not-found";
import ErrorBoundaryPage from "@/app/error";

describe("Global Spider-Man Navigation & Chrome", () => {
  const originalClipboard = navigator.clipboard;
  const originalScrollTo = Element.prototype.scrollTo;

  beforeEach(() => {
    mockPathname = "/";
    mockPush.mockReset();
    localStorage.clear();
    document.documentElement.classList.add("dark");
    document.documentElement.classList.remove("intro-go", "intro-pending");
    Element.prototype.scrollTo = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("# Agent Manifest", { status: 200 }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.style.overflow = "";
    Element.prototype.scrollTo = originalScrollTo;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: originalClipboard,
    });
  });

  it("renders centered pill links and CommandPalette inside Navbar", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: /home/i })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: /work/i })).toHaveAttribute(
      "href",
      "/#selected-work",
    );
    expect(screen.getByRole("link", { name: /credentials/i })).toHaveAttribute(
      "href",
      "/credentials",
    );
    expect(screen.getByRole("link", { name: /notes/i })).toHaveAttribute(
      "href",
      "/engineering-notes",
    );
    expect(
      screen.getByRole("button", { name: /open command palette/i }),
    ).toBeInTheDocument();
  });

  it("opens CommandPalette modal without transformed or backdrop-blurred ancestors and defers centering to lg", async () => {
    const { container } = render(<Navbar />);
    const header = container.querySelector("header") as HTMLElement;
    const nav = screen.getByRole("navigation", {
      name: /primary navigation/i,
    });
    const menuToggle = screen.getByRole("button", {
      name: /navigation menu/i,
    });

    expect(header.className).toContain("z-[55]");
    expect(header.className).toContain("pointer-events-none");
    expect(header.className).toContain("justify-start");
    expect(header.className).toContain("lg:justify-center");
    expect(header.className).not.toContain("-translate-x-1/2");
    expect(header.className).not.toContain("md:justify-center");

    expect(nav.className).toContain("pointer-events-auto");
    expect(nav.className).not.toContain("backdrop-blur");

    const backdropSpan = nav.querySelector('span[aria-hidden="true"]');
    expect(backdropSpan).toBeInTheDocument();
    expect(backdropSpan?.className).toContain("backdrop-blur-xl");
    expect(backdropSpan?.className).toContain("-z-10");

    expect(menuToggle.className).toContain("lg:hidden");
    expect(menuToggle.className).not.toContain("md:hidden");

    const drawer = document.getElementById(
      menuToggle.getAttribute("aria-controls") ?? "",
    );
    expect(drawer?.className).toContain("lg:flex");
    expect(drawer?.className).not.toContain("md:flex");

    fireEvent.click(
      screen.getByRole("button", { name: /open command palette/i }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: /command palette/i,
    });
    expect(dialog.className).toContain("fixed");
    expect(dialog.className).toContain("inset-0");
    expect(dialog.className).toContain("z-[100]");

    let ancestor: HTMLElement | null = dialog.parentElement;
    while (ancestor && ancestor !== document.body) {
      expect(ancestor.className).not.toMatch(
        /\b(translate|transform|backdrop-blur|filter|perspective|contain)\b/,
      );
      expect(ancestor.className).not.toContain("-translate-x");
      ancestor = ancestor.parentElement;
    }

    fireEvent.keyDown(window, { key: "Escape" });
  });

  it("guards null pathname, toggles mobile drawer, and dismisses on Escape, outside click, and link click", () => {
    mockPathname = null;
    const removeDocSpy = vi.spyOn(document, "removeEventListener");
    const { unmount } = render(<Navbar />);

    const menuToggle = screen.getByRole("button", {
      name: /navigation menu/i,
    });
    expect(menuToggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menuToggle);
    expect(menuToggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(menuToggle);

    fireEvent.click(menuToggle);
    expect(menuToggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerDown(document.body);
    expect(menuToggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menuToggle);
    expect(menuToggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("link", { name: /credentials/i }));
    expect(menuToggle).toHaveAttribute("aria-expanded", "false");

    // Reopen drawer so mobileOpen === true during unmount cleanup verification
    fireEvent.click(menuToggle);
    expect(menuToggle).toHaveAttribute("aria-expanded", "true");
    removeDocSpy.mockClear();

    unmount();
    const removedEvents = removeDocSpy.mock.calls.map(([evt]) => evt);
    expect(removedEvents).toContain("keydown");
    expect(removedEvents).toContain("pointerdown");
  });

  it("marks active route link with aria-current in Navbar", () => {
    mockPathname = "/engineering-notes/some-post";
    render(<Navbar />);
    expect(screen.getByRole("link", { name: /notes/i })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("shows theme-aware NoteCallout in UtilityControls and opens AgentPlainTextModal", async () => {
    render(<UtilityControls />);
    expect(screen.getByText(/psst\. try the paper side/i)).toBeInTheDocument();

    const agentButton = screen.getByRole("button", {
      name: /plain-text agent/i,
    });
    expect(agentButton).toBeInTheDocument();

    act(() => {
      applyTheme("light");
    });
    expect(screen.getByText(/back to symbiote mode\?/i)).toBeInTheDocument();

    fireEvent.click(agentButton);
    expect(
      await screen.findByRole("dialog", { name: /agent plain-text profile/i }),
    ).toBeInTheDocument();
  });

  it("renders SiteBackBar with clearance padding and back link", () => {
    const { container } = render(
      <SiteBackBar href="/credentials" label="Back to Credentials" />,
    );
    const link = screen.getByRole("link", { name: /back to credentials/i });
    expect(link).toHaveAttribute("href", "/credentials");
    expect(container.firstChild).toHaveClass("pt-24");
  });

  it("expands SpideyStatusPill on click, links to /#devops, restores focus on Escape, and closes on outside click", () => {
    const { container } = render(<SpideyStatusPill />);
    expect(container.querySelector(".spidey-status-pill")).toBeInTheDocument();

    const toggle = screen.getByRole("button", {
      name: /spidey-sense system status/i,
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /devops/i })).toHaveAttribute(
      "href",
      "/#devops",
    );
    expect(
      screen.getByRole("region", { name: /live cluster telemetry/i }),
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerDown(document.body);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("renders Footer signature, web canvas, social tooltips, email copy feedback, and missing clipboard guard", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: { writeText },
    });

    const { container, rerender } = render(<Footer />);
    expect(screen.getByLabelText(/Tushar Kanti Dey/i)).toBeInTheDocument();
    expect(
      container.querySelector('[data-gl-fallback="web"]'),
    ).toBeInTheDocument();

    const copyBtn = screen.getByRole("button", { name: /copy email/i });
    fireEvent.click(copyBtn);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(selfData.email));
    expect(
      screen.getByRole("button", { name: /email copied/i }),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /^x$/i })).toHaveAttribute(
      "href",
      expect.stringContaining(selfData.socials_username.twitter),
    );
    expect(screen.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
      "href",
      expect.stringContaining(selfData.socials_username.linkedin),
    );
    expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute(
      "href",
      expect.stringContaining(selfData.socials_username.github),
    );
    expect(screen.getByRole("link", { name: /instagram/i })).toHaveAttribute(
      "href",
      expect.stringContaining(selfData.socials_username.instagram),
    );

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    rerender(<Footer />);
    expect(() =>
      fireEvent.click(screen.getByRole("button", { name: /email/i })),
    ).not.toThrow();
  });

  it("mounts single persistent global chrome in SiteShell", () => {
    const { container } = render(
      <SiteShell>
        <main data-testid="page-child">Dossier Content</main>
      </SiteShell>,
    );
    expect(container.querySelector("#social-gooey")).toBeInTheDocument();
    expect(
      container.querySelector('[data-gl-fallback="sky"]'),
    ).toBeInTheDocument();
    expect(screen.getByTestId("page-child")).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: /primary navigation/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /spidey-sense system status/i }),
    ).toBeInTheDocument();

    const pageChild = screen.getByTestId("page-child");
    const flex1Wrapper = pageChild.parentElement as HTMLElement;
    expect(flex1Wrapper).toHaveClass("flex-1");
    expect(flex1Wrapper.className).not.toContain("z-10");

    expect(
      screen.getByText(/all rights reserved/i).className,
    ).not.toContain("text-muted-foreground/75");
  });

  it("renders ArticlePage with z-10 SiteBackBar above ArticleHero and without legacy ArticleFooter", () => {
    const samplePost: ArticlePost = {
      id: "note-1",
      slug: "resilient-queues",
      title: "Resilient Queues",
      subtitle: "Backpressure under load",
      date: "2026-10-12",
      readTime: 6,
      category: "Systems",
      description: "Queue bounds and retries.",
      difficulty: "Intermediate",
      content: "<h2>Architecture</h2><p>Bounded worker pools.</p>",
      whatILearned: ["Bound every queue"],
      improvements: ["Adaptive concurrency"],
    };

    render(<ArticlePage post={samplePost} slug={samplePost.slug} />);

    const backLink = screen.getByRole("link", {
      name: /back to engineering notes/i,
    });
    expect(backLink).toHaveAttribute("href", "/engineering-notes");

    const siteBackBarWrapper = backLink.parentElement as HTMLElement;
    expect(siteBackBarWrapper.className).toContain("relative");
    expect(siteBackBarWrapper.className).toContain("z-10");

    const outerContainer = siteBackBarWrapper.parentElement as HTMLElement;
    expect(outerContainer.className).toContain("relative");
    expect(outerContainer.className).toContain("z-10");

    expect(screen.queryByText(/back to notes/i)).toBeNull();
  });

  it("renders HomePageShell immediately without blocking PreLoader or duplicate chrome", () => {
    render(<HomePageShell />);
    expect(
      screen.getByRole("region", {
        name: /introduction to tushar kanti dey/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("styles GlobalNotFound with Spider-Verse Noir copy and Error with reset callback", () => {
    const htmlMarkup = GlobalNotFound();
    const { container } = render(htmlMarkup.props.children[1].props.children);
    expect(container).toHaveTextContent(/Wrong Universe · 404/i);
    expect(screen.getByRole("link", { name: /home/i })).toHaveAttribute(
      "href",
      "/",
    );

    const reset = vi.fn();
    render(
      <ErrorBoundaryPage
        error={Object.assign(new Error("boom"), { digest: "ERR-42" })}
        reset={reset}
      />,
    );
    expect(screen.getByText(/ERR-42/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
