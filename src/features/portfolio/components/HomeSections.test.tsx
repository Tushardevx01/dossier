import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("next/font/local", () => ({
  default: () => ({
    className: "mock-font",
    variable: "--mock-font",
  }),
}));

import { ViewModeToggle } from "@/components/ui/ViewModeToggle";
import { TechBadge } from "@/components/technology/TechBadge";
import { Projects } from "@/features/case-studies/components/Projects";
import { Contact } from "@/features/contact/components/Contact";
import { ContactSocials } from "@/features/contact/components/ContactSocials";
import { resolveTechStackItem } from "@/lib/technology/tech";
import { ExperienceCard } from "./ExperienceCard";
import { DevOps } from "./sections/DevOps";
import { Experience } from "./sections/Experience";
import { Skills } from "./sections/Skills";

describe("ViewModeToggle & Home Sections", () => {
  const originalStartViewTransition = document.startViewTransition;
  const originalMatchMedia = window.matchMedia;

  beforeAll(() => {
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

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      writable: true,
      value: originalStartViewTransition,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("persists projects-view in localStorage, falls back on corrupt values, and uses ViewTransition", () => {
    localStorage.setItem("projects-view", "invalid-mode");

    const startViewTransition = vi.fn((arg: unknown) => {
      if (typeof arg === "function") {
        (arg as () => void)();
      } else if (
        arg &&
        typeof arg === "object" &&
        "update" in arg &&
        typeof (arg as { update: unknown }).update === "function"
      ) {
        (arg as { update: () => void }).update();
      }
      return {
        finished: Promise.resolve(),
        ready: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        types: new Set<string>(),
        skipTransition: () => {},
      };
    });

    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      writable: true,
      value: startViewTransition,
    });

    const onChange = vi.fn();
    render(
      <ViewModeToggle
        storageKey="projects-view"
        defaultMode="grid"
        onChange={onChange}
      />,
    );
    const gridBtn = screen.getByRole("button", { name: /grid view/i });
    const listBtn = screen.getByRole("button", { name: /list view/i });

    expect(gridBtn).toHaveAttribute("aria-pressed", "true");
    expect(gridBtn).toHaveAttribute("data-sound", "tick");
    expect(gridBtn).toHaveAttribute("data-cursor", "button");
    expect(listBtn).toHaveAttribute("aria-pressed", "false");
    expect(listBtn).toHaveAttribute("data-sound", "tick");
    expect(listBtn).toHaveAttribute("data-cursor", "button");

    fireEvent.click(listBtn);
    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("list");
    expect(localStorage.getItem("projects-view")).toBe("list");
    expect(listBtn).toHaveAttribute("aria-pressed", "true");
    expect(gridBtn).toHaveAttribute("aria-pressed", "false");
  });

  it("handles SecurityError on localStorage cleanly in ViewModeToggle", () => {
    const securityErr = new DOMException("Storage denied", "SecurityError");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw securityErr;
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw securityErr;
    });

    const onChange = vi.fn();
    expect(() =>
      render(
        <ViewModeToggle
          storageKey="projects-view"
          defaultMode="grid"
          onChange={onChange}
        />,
      ),
    ).not.toThrow();

    const listBtn = screen.getByRole("button", { name: /list view/i });
    expect(() => fireEvent.click(listBtn)).not.toThrow();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("list");
    expect(listBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("switches Projects between semantic grid cards and hover-dim list rows with LinkPreview", () => {
    const { container } = render(<Projects />);

    // Grid mode should use semantic tokens, no hardcoded bg-[#0c0c0c] / bg-black / text-white
    expect(container.querySelector(".bg-black")).toBeNull();
    expect(container.querySelector('[class*="bg-[#0c0c0c]"]')).toBeNull();
    expect(container.querySelector('[class*="text-white"]')).toBeNull();
    expect(container.querySelector(".text-emerald-700")).toBeNull();

    const gridExploreLinks = screen.getAllByRole("link", {
      name: /explore .* case study/i,
    });
    expect(gridExploreLinks.length).toBeGreaterThan(1);
    expect(new Set(gridExploreLinks.map((el) => el.getAttribute("aria-label"))).size).toBe(
      gridExploreLinks.length,
    );

    const cardArticle = container.querySelector("article");
    expect(cardArticle).toHaveClass("group/card");
    expect(cardArticle).not.toHaveClass("group");

    const halftoneSheen = container.querySelector(
      '[data-testid="project-halftone-sheen"]',
    );
    expect(halftoneSheen).toBeInTheDocument();
    expect(halftoneSheen).toHaveClass("group-hover/card:opacity-100");
    expect(cardArticle?.querySelector("span.group")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /list view/i }));
    const list = container.querySelector("ul.hover-dim-list");
    expect(list).toBeInTheDocument();
    expect(list?.querySelectorAll(":scope > li").length).toBeGreaterThan(0);
    expect(list?.querySelector('[style*="social-gooey"]')).toBeInTheDocument();

    const caseStudyLinks = screen.getAllByRole("link", { name: /case study/i });
    expect(caseStudyLinks[0]).toHaveAttribute("data-cursor", "link");
    expect(caseStudyLinks[0]).toHaveAttribute("data-sound", "tap");
    expect(caseStudyLinks[0].getAttribute("href")).toMatch(/^\/work\//);
    expect(
      new Set(caseStudyLinks.map((el) => el.getAttribute("aria-label"))).size,
    ).toBe(caseStudyLinks.length);
  });

  it("hydrates Projects directly into list mode when projects-view is stored as list", () => {
    localStorage.setItem("projects-view", "list");
    const { container } = render(<Projects />);
    expect(container.querySelector("ul.hover-dim-list")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /list view/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("renders Skills & TechBadge with semantic tokens, GooeyTooltip, and accessible expand toggle", () => {
    const resolved = resolveTechStackItem({ techKey: "TypeScript" });
    const { container } = render(
      <>
        <TechBadge tech={resolved} />
        <Skills />
      </>,
    );

    expect(container.querySelector(".bg-black")).toBeNull();
    expect(container.querySelector('[class*="text-white"]')).toBeNull();
    expect(container.querySelector(".shadow-2xs")).toBeNull();
    expect(container.querySelector("span[aria-label]")).toBeNull();
    expect(container.querySelector("span[aria-describedby]")).toBeNull();
    const gooLayer = container.querySelector('[style*="tip-goo"]');
    expect(gooLayer).toBeInTheDocument();
    expect(gooLayer?.innerHTML).toContain("bg-popover");
    expect(gooLayer?.innerHTML).not.toContain("bg-popover/95");
    expect(gooLayer?.innerHTML).not.toContain("ring-1");
    expect(screen.getAllByText(resolved.description).length).toBeGreaterThan(0);

    const toggleBtn = screen.getByRole("button", {
      name: /additional technologies/i,
    });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");
  });

  it("renders ExperienceCard with LinkPreview URL and accessible expandable highlights", () => {
    const { container } = render(
      <>
        <ExperienceCard
          role="Full Stack Engineer"
          year="June 2024 - Present"
          company="AZMTH"
          url="https://azmth.in/"
          impactSummary="Owned delivery"
          description={["Built pipelines", "Shipped apps"]}
          technologies={["Next.js", "TypeScript"]}
        />
        <Experience />
      </>,
    );

    const links = screen.getAllByRole("link", { name: /AZMTH/i });
    expect(links[0]).toHaveAttribute("href", "https://azmth.in/");
    expect(links[0]).toHaveAttribute("data-cursor", "external");
    expect(
      container.querySelector('[style*="social-gooey"]'),
    ).toBeInTheDocument();

    const expandBtns = screen.getAllByRole("button", {
      name: /highlights|details/i,
    });
    expect(expandBtns[0]).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Built pipelines")).not.toBeInTheDocument();

    fireEvent.click(expandBtns[0]);
    expect(expandBtns[0]).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Built pipelines")).toBeInTheDocument();
    expect(screen.getByText("Shipped apps")).toBeInTheDocument();

    fireEvent.click(expandBtns[0]);
    expect(expandBtns[0]).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Built pipelines")).not.toBeInTheDocument();
  });

  it("renders ExperienceCard cleanly without url or description bullets", () => {
    render(
      <ExperienceCard
        role="Platform Engineer"
        year="2023"
        company="Stealth Lab"
        impactSummary="Built internal tooling"
        description={[]}
        technologies={["Go"]}
      />,
    );

    expect(screen.getByText("Stealth Lab")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Stealth Lab/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /highlights|details/i }),
    ).not.toBeInTheDocument();
  });

  it("keeps DevOps outer chrome semantic while preserving dark obsidian .surface-terminal telemetry", () => {
    // Explicitly ensure missing matchMedia / scrollTo never crash jsdom
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const { container } = render(<DevOps />);
    const heading = screen.getByRole("heading", {
      name: /production control/i,
    });
    expect(heading.className).toContain("text-foreground");

    const terminal = container.querySelector(".surface-terminal");
    expect(terminal).toBeInTheDocument();
    expect(terminal).toHaveTextContent(/Operational/i);
    expect(terminal).toHaveTextContent(/Live Runtime Logs/i);
  });

  it("renders Contact & ContactSocials with semantic surfaces, LinkPreview, and external cursors", () => {
    const { container } = render(
      <>
        <Contact />
        <ContactSocials />
      </>,
    );

    expect(container.querySelector(".bg-black")).toBeNull();
    expect(container.querySelector('[class*="text-white"]')).toBeNull();
    expect(
      container.querySelector('[style*="social-gooey"]'),
    ).toBeInTheDocument();

    const githubLinks = screen.getAllByRole("link", {
      name: /visit github/i,
    });
    expect(githubLinks[0]).toHaveAttribute("data-cursor", "external");
    expect(githubLinks[0]).toHaveAttribute("target", "_blank");
    expect(githubLinks[0]).toHaveAttribute("rel", "noopener noreferrer");

    expect(screen.getByPlaceholderText("Your name")).toHaveAttribute(
      "name",
      "senderName",
    );
    expect(screen.getByPlaceholderText("Your name").className).not.toContain(
      "placeholder:text-muted-foreground/75",
    );
    expect(screen.getByPlaceholderText("your@email.com")).toHaveAttribute(
      "name",
      "senderEmail",
    );
  });
});
