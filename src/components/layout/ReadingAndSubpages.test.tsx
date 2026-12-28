import "@testing-library/jest-dom/vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

vi.mock("@/features/credentials/components/CertificatePreviewWrapper", () => ({
  CertificatePreviewWrapper: ({
    credential,
  }: {
    credential: { title: string };
  }) => <div data-testid="cert-preview">{credential.title}</div>,
}));

vi.mock(
  "@/features/credentials/components/CardCertificatePreviewWrapper",
  () => ({
    CardCertificatePreviewWrapper: ({
      credential,
    }: {
      credential: { title: string };
    }) => <div data-testid="card-cert-preview">{credential.title}</div>,
  }),
);

vi.mock("react-pdf", () => ({
  Document: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mock-pdf-doc">{children}</div>
  ),
  Page: ({ pageNumber }: { pageNumber: number }) => (
    <div data-testid={`mock-pdf-page-${pageNumber}`} />
  ),
  pdfjs: { GlobalWorkerOptions: { workerSrc: "" } },
}));

vi.mock("@/features/resume/components/PDFViewer", () => ({
  default: ({ pdfUrl }: { pdfUrl: string }) => (
    <div data-testid="mock-pdf-viewer">{pdfUrl}</div>
  ),
}));

import { ReadingProgressMenu } from "./ReadingProgressMenu";
import { SharePage } from "./SharePage";
import { ArticleToc } from "@/features/engineering-notes/components/ArticleToc";
import { ArticlePage } from "@/features/engineering-notes/components/ArticlePage";
import { NotesListClient } from "@/features/engineering-notes/components/NotesListClient";
import { TagBadge } from "@/features/engineering-notes/components/TagBadge";
import { getTechColor } from "@/components/technology/ProjectTechBadge";
import type { ArticlePost } from "@/features/engineering-notes/types/article";
import { renderMarkdownToHtml } from "@/lib/markdown";
import { CaseStudyRenderer } from "@/features/case-studies/components/CaseStudyRenderer";
import { CodeBlock } from "@/features/case-studies/components/CodeBlock";
import { AsciiDiagram } from "@/features/case-studies/components/AsciiDiagram";
import { TechnicalMatrix } from "@/features/case-studies/components/TechnicalMatrix";
import { CredentialsRegistry } from "@/features/credentials/components/CredentialsRegistry";
import { CertificatePreview } from "@/features/credentials/components/CertificatePreview";
import { CredentialIdCopy } from "@/features/credentials/components/CredentialIdCopy";
import { ResumePage } from "@/features/resume/components/ResumePage";
import type { ParsedCaseStudy } from "@/features/case-studies/lib/case-study-parser";
import type { Credential } from "@/server/db/schema";

describe("ReadingProgressMenu, SharePage & Subpage Parity", () => {
  const originalMatchMedia = window.matchMedia;
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalScrollTo = window.scrollTo;
  const originalNavigatorShare = navigator.share;
  const originalClipboard = navigator.clipboard;

  beforeEach(() => {
    localStorage.clear();
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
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
    window.scrollTo = originalScrollTo;
    Object.defineProperty(navigator, "share", {
      configurable: true,
      writable: true,
      value: originalNavigatorShare,
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: originalClipboard,
    });
  });

  it("opens ReadingProgressMenu TOC drawer, renders SVG progress ring, selects section, and closes on Escape & outside click", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ReadingProgressMenu
        items={[
          { id: "overview", title: "Overview" },
          { id: "architecture", title: "Architecture" },
        ]}
        activeId="overview"
        onSelect={onSelect}
      />,
    );

    const menuRoot = container.querySelector(".reading-menu");
    expect(menuRoot).toBeInTheDocument();
    expect(menuRoot).toHaveClass("surface-terminal");
    expect(menuRoot?.parentElement?.className).toContain("z-[45]");
    expect(container.querySelector("svg circle")).toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: /overview/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerDown(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("button", { name: "Architecture" }));
    expect(onSelect).toHaveBeenCalledWith("architecture");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("discovers headings in ReadingProgressMenu without matchMedia or IntersectionObserver", () => {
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

    const { container } = render(
      <>
        <article id="article-prose">
          <h2>First Section</h2>
          <p>Content</p>
          <h3>Nested Topic</h3>
        </article>
        <ReadingProgressMenu containerSelector="#article-prose" />
      </>,
    );

    expect(container.querySelector(".reading-menu")).toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: /first section/i });
    fireEvent.click(trigger);
    const nestedBtn = screen.getByRole("button", { name: "Nested Topic" });
    expect(() => fireEvent.click(nestedBtn)).not.toThrow();
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("invokes navigator.share cleanly (ignoring AbortError) and falls back to clipboard with Copied link feedback & timer cleanup", async () => {
    const shareAbort = vi
      .fn()
      .mockRejectedValue(new DOMException("Cancelled", "AbortError"));
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      configurable: true,
      writable: true,
      value: shareAbort,
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      writable: true,
      value: { writeText },
    });

    const { rerender, unmount } = render(
      <SharePage
        title="Kafka Scale"
        url="https://www.tushardevx01.tech/work/kafka"
      />,
    );

    const shareBtn = screen.getByRole("button", { name: "Share page" });
    fireEvent.click(shareBtn);
    await waitFor(() =>
      expect(shareAbort).toHaveBeenCalledWith({
        title: "Kafka Scale",
        url: "https://www.tushardevx01.tech/work/kafka",
      }),
    );
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.queryByText("Copied link")).not.toBeInTheDocument();

    Object.defineProperty(navigator, "share", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    rerender(
      <SharePage
        title="Kafka Scale"
        url="https://www.tushardevx01.tech/work/kafka"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Share page" }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        "https://www.tushardevx01.tech/work/kafka",
      ),
    );
    expect(screen.getByText("Copied link")).toBeInTheDocument();

    const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");
    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
  });

  it("upgrades ArticleToc to interactive scroll-spy buttons and wires SharePage & ReadingProgressMenu in ArticlePage", () => {
    const observerCallbacks: IntersectionObserverCallback[] = [];
    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        observerCallbacks.push(cb);
      }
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

    const post: ArticlePost = {
      id: "note-1",
      slug: "kafka-scale",
      title: "Kafka Scale",
      subtitle: "Backpressure architecture",
      date: "2026-10-12",
      readTime: 6,
      category: "Systems",
      description: "Queue bounds",
      difficulty: "Intermediate",
      content:
        "<h2>Overview</h2><p>Intro</p><h2>Partitioning</h2><p>Details</p>",
      whatILearned: ["Bound queues"],
      improvements: ["Adaptive batching"],
    };

    const { container } = render(<ArticlePage post={post} slug={post.slug} />);

    expect(container.querySelector("#article-prose")).toBeInTheDocument();
    expect(container.querySelector(".reading-menu")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Share page" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".bg-zinc-950")).toBeNull();
    const leakedWhite = Array.from(
      container.querySelectorAll('[class*="text-white"]'),
    ).filter((el) => !el.closest(".surface-terminal"));
    expect(leakedWhite).toEqual([]);

    const tocNav = screen.getByRole("navigation", {
      name: /article navigation/i,
    });
    const tocAside = tocNav.closest("aside") as HTMLElement;
    expect(tocAside.className).toContain("2xl:block");
    expect(tocAside.className).not.toContain("xl:block");
    const partBtn = tocNav.querySelector("button:nth-of-type(1)");
    expect(partBtn).toBeInTheDocument();

    const h2 = container.querySelectorAll("#article-prose h2")[1];
    expect(h2).toBeInTheDocument();
    act(() => {
      observerCallbacks.forEach((cb) =>
        cb(
          [
            {
              isIntersecting: true,
              target: h2,
              boundingClientRect: { top: 20 } as DOMRectReadOnly,
            } as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver,
        ),
      );
    });

    const buttons = Array.from(tocNav.querySelectorAll("button"));
    const partitioningButton = buttons.find((btn) =>
      btn.textContent?.includes("Partitioning"),
    );
    expect(partitioningButton).toBeDefined();
    expect(partitioningButton).toHaveAttribute("aria-current", "location");
    const readingMenuEl = container.querySelector(
      ".reading-menu",
    ) as HTMLElement;
    expect(
      within(readingMenuEl).getByRole("button", { name: /partitioning/i }),
    ).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(partitioningButton!);
    expect(window.scrollTo).toHaveBeenCalled();

    const { container: standaloneToc } = render(
      <>
        <div className="article-content">
          <h2>Standalone Heading</h2>
        </div>
        <ArticleToc />
      </>,
    );
    expect(standaloneToc.querySelector("aside nav button")).toBeInTheDocument();
  });

  it("resets ArticleToc, ReadingProgressMenu, and CaseStudyShell state across soft-navigation slug changes", () => {
    const post1: ArticlePost = {
      id: "note-1",
      slug: "note-one",
      title: "Note One",
      subtitle: "First",
      date: "2026-10-12",
      readTime: 5,
      category: "Systems",
      description: "First note",
      difficulty: "Intermediate",
      content: "<h2>Alpha Section</h2><p>One</p><h2>Beta Section</h2><p>Two</p>",
      whatILearned: ["Bound queues"],
      improvements: [],
    };
    const post2: ArticlePost = {
      ...post1,
      id: "note-2",
      slug: "note-two",
      title: "Note Two",
      subtitle: "Second",
      content: "<h2>Gamma Overview</h2><p>Three</p><h2>Delta Details</h2><p>Four</p>",
    };

    const { container, rerender } = render(
      <ArticlePage post={post1} slug={post1.slug} />,
    );
    const articleMenu = container.querySelector(".reading-menu") as HTMLElement;
    const menuTrigger = within(articleMenu).getByRole("button", {
      name: /alpha section/i,
    });
    fireEvent.click(menuTrigger);
    expect(menuTrigger).toHaveAttribute("aria-expanded", "true");

    rerender(<ArticlePage post={post2} slug={post2.slug} />);
    const updatedToc = screen.getByRole("navigation", {
      name: /article navigation/i,
    });
    expect(
      within(updatedToc).getByRole("button", { name: /gamma overview/i }),
    ).toHaveAttribute("aria-current", "location");
    expect(
      within(updatedToc).queryByRole("button", { name: /alpha section/i }),
    ).toBeNull();
    const updatedArticleMenu = container.querySelector(
      ".reading-menu",
    ) as HTMLElement;
    const updatedTrigger = within(updatedArticleMenu).getByRole("button", {
      name: /gamma overview/i,
    });
    expect(updatedTrigger).toHaveAttribute("aria-expanded", "false");

    const parsed1: ParsedCaseStudy = {
      totalDiagrams: 0,
      sections: [
        {
          id: "problem-1",
          number: "01",
          title: "Problem One",
          badge: "SPEC",
          sectionType: "problem",
          pattern: "A",
          intro: ["First"],
          readingText: [],
          constraints: [],
          diagrams: [],
          challenges: [],
          solutions: [],
          decisions: [],
          outcomes: [],
          tables: [],
          supportingItems: [],
          rawContentHtml: "",
        },
        {
          id: "solution-1",
          number: "02",
          title: "Solution One",
          badge: "ARCH",
          sectionType: "approach",
          pattern: "B",
          intro: ["Second"],
          readingText: [],
          constraints: [],
          diagrams: [],
          challenges: [],
          solutions: [],
          decisions: [],
          outcomes: [],
          tables: [],
          supportingItems: [],
          rawContentHtml: "",
        },
      ],
    };
    const parsed2: ParsedCaseStudy = {
      totalDiagrams: 0,
      sections: [
        {
          ...parsed1.sections[0],
          id: "problem-2",
          title: "Problem Two",
        },
        {
          ...parsed1.sections[1],
          id: "solution-2",
          title: "Solution Two",
        },
      ],
    };

    const caseView = render(
      <CaseStudyRenderer
        parsed={parsed1}
        meta={{
          slug: "case-one",
          title: "Case One",
          subtitle: "First",
          excerpt: "First",
          category: "Systems",
          level: "Advanced",
          readTime: 5,
          date: "2026",
          tags: ["Go"],
        }}
      />,
    );

    const nav1 = within(caseView.container).getByRole("complementary", {
      name: /technical case study navigator/i,
    });
    const secondBtn = within(nav1).getByRole("button", {
      name: /solution one/i,
    });
    fireEvent.click(secondBtn);
    expect(secondBtn).toHaveAttribute("aria-current", "location");

    caseView.rerender(
      <CaseStudyRenderer
        parsed={parsed2}
        meta={{
          slug: "case-two",
          title: "Case Two",
          subtitle: "Second",
          excerpt: "Second",
          category: "Systems",
          level: "Advanced",
          readTime: 6,
          date: "2026",
          tags: ["Go"],
        }}
      />,
    );

    const nav2 = within(caseView.container).getByRole("complementary", {
      name: /technical case study navigator/i,
    });
    expect(
      within(nav2).getByRole("button", { name: /problem two/i }),
    ).toHaveAttribute("aria-current", "location");
  });

  it("supports ViewModeToggle, hover-dim-list, distinct link names, semantic TagBadge, and surface-terminal markdown code blocks", () => {
    const html = renderMarkdownToHtml(
      "### Subheading\n\nUse `npm test` with [docs](https://example.com).\n\n```ts\nconst x = 1;\n```",
    );
    expect(html).toContain("surface-terminal");
    expect(html).not.toContain("text-white");
    expect(html).not.toContain("bg-neutral-900");

    const { container } = render(
      <>
        <TagBadge type="level" label="Beginner" />
        <NotesListClient
          categories={["All", "Systems"]}
          posts={[
            {
              id: "note-1",
              slug: "test-note",
              title: "Test Note",
              subtitle: "Deep dive",
              date: "2026-01-01",
              readTime: 4,
              category: "Systems",
              difficulty: "Intermediate",
              description: "Summary",
            },
            {
              id: "note-2",
              slug: "second-note",
              title: "Second Note",
              subtitle: "Another dive",
              date: "2026-01-02",
              readTime: 5,
              category: "Systems",
              difficulty: "Beginner",
              description: "Second summary",
            },
          ]}
        />
      </>,
    );

    expect(container.querySelector(".bg-zinc-800")).toBeNull();
    expect(container.querySelector('[class*="text-white"]')).toBeNull();
    expect(screen.getAllByText("Beginner")[0].className).toContain(
      "text-emerald-800",
    );
    expect(getTechColor("Next.js")).toBe("currentColor");
    expect(container.querySelector("ul.hover-dim-list")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /list view/i }));
    expect(localStorage.getItem("notes-view")).toBe("list");
    expect(container.querySelector("ul.hover-dim-list")).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Read Test Note" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Read Second Note" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /grid view/i }));
    expect(localStorage.getItem("notes-view")).toBe("grid");
    expect(container.querySelector("ul.hover-dim-list")).toBeNull();
  });

  it("migrates case study chrome to semantic tokens, removes mobile sticky CaseStudyIndex, mounts ReadingProgressMenu/SharePage/SiteBackBar, and marks technical islands with surface-terminal", () => {
    const parsed: ParsedCaseStudy = {
      totalDiagrams: 1,
      sections: [
        {
          id: "problem",
          number: "01",
          title: "The Problem",
          badge: "SPEC",
          sectionType: "problem",
          pattern: "A",
          intro: ["System bottleneck details."],
          readingText: [],
          constraints: ["Zero data loss"],
          diagrams: [
            {
              id: "diag-1",
              title: "Data Flow",
              badge: "FLOW",
              caption: "Pipeline",
              ascii: "A -> B",
              rawHtml: "",
            },
          ],
          challenges: [],
          solutions: [],
          decisions: [],
          outcomes: [],
          tables: [
            {
              title: "Endpoints",
              headers: ["Path", "Method"],
              rows: [["/health", "GET"]],
            },
          ],
          supportingItems: [],
          rawContentHtml: "",
        },
      ],
    };

    const { container } = render(
      <>
        <CaseStudyRenderer
          parsed={parsed}
          meta={{
            slug: "runstack",
            title: "RunStack",
            subtitle: "Distributed Runner",
            excerpt: "Isolated execution",
            category: "Systems",
            level: "Advanced",
            readTime: 8,
            date: "2026",
            tags: ["Go", "Docker"],
          }}
          nextCaseStudy={{
            slug: "aegis",
            title: "Aegis",
            subtitle: "Zero Trust Gateway",
          }}
        />
        <CodeBlock code="const a = 1;" language="ts" />
        <AsciiDiagram ascii="X -> Y" title="Topology" />
        <TechnicalMatrix title="Matrix" headers={["Col"]} rows={[["Val"]]} />
      </>,
    );

    const backLinks = screen.getAllByRole("link", {
      name: /back to selected work/i,
    });
    expect(backLinks.length).toBeGreaterThanOrEqual(1);
    backLinks.forEach((link) =>
      expect(link).toHaveAttribute("href", "/#selected-work"),
    );
    expect(backLinks[0].closest("header")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Share page" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".reading-menu")).toBeInTheDocument();

    // Redundant mobile sticky bar removed; desktop aside kept
    expect(
      screen.queryByRole("navigation", {
        name: /case study sections navigation/i,
      }),
    ).toBeNull();
    expect(
      screen.getByRole("complementary", {
        name: /technical case study navigator/i,
      }),
    ).toBeInTheDocument();

    // Technical islands remain dark obsidian surface-terminal
    const terminals = container.querySelectorAll(".surface-terminal");
    expect(terminals.length).toBeGreaterThanOrEqual(4);

    // Non-terminal shells/cards must not use hardcoded bg-black or bg-[#07070a]
    expect(container.querySelector(".bg-black")).toBeNull();
    expect(container.querySelector('[class*="bg-[#07070a]"]')).toBeNull();

    // Light-mode emerald & muted contrast guards
    expect(container.querySelector(".text-emerald-700")).toBeNull();
    expect(container.querySelector('[class*="text-muted-foreground/80"]')).toBeNull();
  });

  it("renders CredentialsRegistry, CredentialRecordCard, and ResumePage with semantic theme surfaces", () => {
    const sampleCred: Credential = {
      id: 1,
      slug: "cloud-architect",
      title: "Cloud Architect",
      issuer: "CNCF",
      issueDate: new Date("2026-01-15T00:00:00.000Z"),
      objectLink: "credentials/1/cert.pdf",
      credentialLink: "https://example.com/verify",
      description: "Cloud architecture credential.",
      createdAt: new Date("2026-01-15T00:00:00.000Z"),
      updatedAt: new Date("2026-01-15T00:00:00.000Z"),
    };

    const { container } = render(
      <>
        <CredentialsRegistry credentials={[sampleCred]} />
        <CertificatePreview credential={{ ...sampleCred, objectLink: "" }} />
        <CredentialIdCopy credentialId="CERT-123" inline />
        <ResumePage />
      </>,
    );

    expect(container.querySelector('[class*="bg-[#0c0c0c]"]')).toBeNull();
    expect(container.querySelector(".bg-zinc-950")).toBeNull();
    expect(container.querySelector(".bg-neutral-950")).toBeNull();
    const leakedWhite = Array.from(
      container.querySelectorAll('[class*="text-white"]'),
    ).filter((el) => !el.closest(".surface-terminal"));
    expect(leakedWhite).toEqual([]);

    expect(
      screen.getByRole("link", { name: /cloud architect/i }),
    ).toHaveAttribute("href", "/credentials/cloud-architect");
    expect(
      screen.getByRole("heading", { name: /resume/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/official certificate record/i),
    ).toBeInTheDocument();
  });
});
