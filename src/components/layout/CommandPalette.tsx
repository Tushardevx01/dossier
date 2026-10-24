"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { selfData } from "@/config/profile";
import { siteConfig } from "@/config/site";
import {
  LuSearch,
  LuFolderGit2,
  LuLayers,
  LuFileText,
  LuCopy,
  LuArrowUpRight,
  LuX,
  LuCompass,
  LuCpu,
  LuTerminal,
  LuCheck,
  LuSmartphone,
  LuGlobe,
  LuWorkflow,
  LuAward,
} from "react-icons/lu";

interface CommandItem {
  id: string;
  label: string;
  category: "Navigation" | "Case Studies" | "Actions";
  description?: string;
  shortcut?: string;
  icon: typeof LuCompass;
  action: () => void;
  keywords: string[];
}

export const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const isKeyboardNavRef = useRef(false);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const router = useRouter();

  const closePalette = useCallback(() => {
    setIsOpen(false);
    setSearch("");
    setSelectedIndex(0);
    isKeyboardNavRef.current = false;
    // Restore focus without jumping viewport scroll
    if (previousFocusRef.current) {
      previousFocusRef.current.focus({ preventScroll: true });
    }
  }, []);

  const openPalette = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement;
    setSelectedIndex(0);
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
    setIsOpen(true);
  }, []);

  // Keyboard shortcut listener (Cmd/Ctrl + K and Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => {
          if (!prev) {
            previousFocusRef.current = document.activeElement as HTMLElement;
            setSelectedIndex(0);
            if (listRef.current) {
              listRef.current.scrollTop = 0;
            }
          }
          return !prev;
        });
      } else if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        closePalette();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closePalette]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      // Auto focus input
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => {
        document.body.style.overflow = "";
        clearTimeout(timer);
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [isOpen]);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(selfData.email);
      setCopiedNotification(true);
      setTimeout(() => {
        setCopiedNotification(false);
        closePalette();
      }, 900);
    } catch {
      // Fallback
      closePalette();
    }
  }, [closePalette]);

  const navigateTo = useCallback(
    (path: string) => {
      closePalette();

      if (path.startsWith("/#")) {
        const targetId = path.slice(2);
        if (typeof window !== "undefined") {
          if (window.location.pathname === "/") {
            setTimeout(() => {
              const el = document.getElementById(targetId);
              if (el) {
                const navOffset = 80;
                const elementPosition = el.getBoundingClientRect().top;
                const offsetPosition =
                  elementPosition + window.scrollY - navOffset;
                window.scrollTo({
                  top: Math.max(0, offsetPosition),
                  behavior: "smooth",
                });
                window.history.pushState(null, "", path);
              }
            }, 60);
            return;
          }
        }
      }

      if (path === "/") {
        if (typeof window !== "undefined" && window.location.pathname === "/") {
          setTimeout(() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            window.history.pushState(null, "", "/");
          }, 60);
          return;
        }
      }

      router.push(path);
    },
    [closePalette, router],
  );

  const commands: CommandItem[] = useMemo(
    () => [
      // Navigation
      {
        id: "nav-home",
        label: "Home",
        category: "Navigation",
        description: "Jump to overview & editorial hero",
        icon: LuCompass,
        action: () => navigateTo("/"),
        keywords: ["home", "main", "start", "landing"],
      },
      {
        id: "nav-about",
        label: "About Me",
        category: "Navigation",
        description: "Engineering background, mindset & bio",
        icon: LuCompass,
        action: () => navigateTo("/#about"),
        keywords: ["about", "bio", "background", "story", "me", "mindset"],
      },
      {
        id: "nav-work",
        label: "Selected Work",
        category: "Navigation",
        description: "Production case studies & outcomes",
        icon: LuFolderGit2,
        action: () => navigateTo("/#selected-work"),
        keywords: ["work", "projects", "case studies", "selected"],
      },
      {
        id: "nav-devops",
        label: "DevOps & Cloud Architecture",
        category: "Navigation",
        description: "CI/CD pipelines, Docker, Kubernetes & cloud automation",
        icon: LuTerminal,
        action: () => navigateTo("/#devops"),
        keywords: [
          "devops",
          "cloud",
          "docker",
          "ci/cd",
          "kubernetes",
          "infrastructure",
          "deploy",
        ],
      },
      {
        id: "nav-stack",
        label: "Technology Matrix",
        category: "Navigation",
        description: "Purpose-organized languages, backend, infra & tooling",
        icon: LuCpu,
        action: () => navigateTo("/#tech"),
        keywords: [
          "stack",
          "technology",
          "tech",
          "matrix",
          "skills",
          "languages",
          "tools",
        ],
      },
      {
        id: "nav-experience",
        label: "Engineering Track Record",
        category: "Navigation",
        description: "Full-time roles, platform leadership & impact",
        icon: LuFileText,
        action: () => navigateTo("/#experience"),
        keywords: [
          "experience",
          "roles",
          "jobs",
          "azmth",
          "cycoders",
          "namespace",
        ],
      },
      {
        id: "nav-contact",
        label: "Open Channel / Contact",
        category: "Navigation",
        description: "Direct email and professional channels",
        icon: LuCompass,
        action: () => navigateTo("/#contact"),
        keywords: ["contact", "email", "collaborate", "hire", "message"],
      },
      {
        id: "nav-credentials",
        label: "Credentials",
        category: "Navigation",
        description:
          "Verified academic qualifications & technical certifications",
        icon: LuAward,
        action: () => navigateTo("/credentials"),
        keywords: [
          "credentials",
          "certifications",
          "degree",
          "education",
          "certificates",
          "qualification",
        ],
      },
      {
        id: "nav-notes",
        label: "Engineering Notes",
        category: "Navigation",
        description: "Technical writing and architecture deep-dives",
        icon: LuFileText,
        action: () => navigateTo("/engineering-notes"),
        keywords: ["notes", "blog", "articles", "writings"],
      },
      {
        id: "nav-resume",
        label: "Resume / CV",
        category: "Navigation",
        description: "Verified engineering CV and experience sheet",
        icon: LuFileText,
        action: () => navigateTo("/resume"),
        keywords: ["resume", "cv", "pdf", "qualifications"],
      },

      // Case Studies
      {
        id: "cs-runstack",
        label: "Case Study: RunStack",
        category: "Case Studies",
        description: "Distributed deployment and job orchestration in Go",
        icon: LuCpu,
        action: () => navigateTo("/work/runstack"),
        keywords: [
          "runstack",
          "orchestrator",
          "kafka",
          "redis",
          "docker",
          "go",
        ],
      },
      {
        id: "cs-aegis",
        label: "Case Study: Aegis",
        category: "Case Studies",
        description: "Air-gapped AIOps & self-healing infrastructure",
        icon: LuLayers,
        action: () => navigateTo("/work/aegis"),
        keywords: [
          "aegis",
          "aiops",
          "sre",
          "incident",
          "remediation",
          "docker",
          "kafka",
          "nestjs",
          "python",
        ],
      },
      {
        id: "cs-carepulse",
        label: "Case Study: CarePulse",
        category: "Case Studies",
        description:
          "Full-stack healthcare appointment & patient onboarding engine",
        icon: LuFileText,
        action: () => navigateTo("/work/carepulse"),
        keywords: [
          "carepulse",
          "healthcare",
          "appointments",
          "appwrite",
          "sms",
          "twilio",
          "nextjs",
          "zod",
          "server-actions",
        ],
      },
      {
        id: "cs-fenix",
        label: "Case Study: Fenix",
        category: "Case Studies",
        description: "Real-time meeting platform with Stream Video SDK & Clerk",
        icon: LuLayers,
        action: () => navigateTo("/work/fenix"),
        keywords: [
          "fenix",
          "stream",
          "video",
          "clerk",
          "meetings",
          "realtime",
          "nextjs",
        ],
      },
      {
        id: "cs-signifiya",
        label: "Case Study: Signifiya",
        category: "Case Studies",
        description:
          "Mobile event infrastructure, native payments & 120Hz engine",
        icon: LuSmartphone,
        action: () => navigateTo("/work/signifiya"),
        keywords: [
          "signifiya",
          "expo",
          "react-native",
          "supabase",
          "razorpay",
          "better-auth",
          "mobile",
        ],
      },
      {
        id: "cs-webscope",
        label: "Case Study: WebScope Pro",
        category: "Case Studies",
        description:
          "Website intelligence platform with Axios, Cheerio & Prisma",
        icon: LuGlobe,
        action: () => navigateTo("/work/webscope"),
        keywords: [
          "webscope",
          "seo",
          "cheerio",
          "axios",
          "prisma",
          "scraper",
          "monitoring",
        ],
      },
      {
        id: "cs-subscription-tracker",
        label: "Case Study: Subscription Tracker",
        category: "Case Studies",
        description:
          "API architecture, Upstash Workflow scheduling & Arcjet security",
        icon: LuWorkflow,
        action: () => navigateTo("/work/subscription-tracker"),
        keywords: [
          "subscription",
          "tracker",
          "express",
          "mongodb",
          "mongoose",
          "arcjet",
          "upstash",
          "workflow",
          "nodemailer",
        ],
      },

      // Actions
      {
        id: "action-copy-email",
        label: "Copy Email Address",
        category: "Actions",
        description: selfData.email,
        shortcut: "↵",
        icon: LuCopy,
        action: copyEmail,
        keywords: ["copy", "email", "clipboard", "contact", "address"],
      },
      {
        id: "action-open-github",
        label: "Open GitHub Profile",
        category: "Actions",
        description: "github.com/tushardevx01",
        shortcut: "↗",
        icon: LuFolderGit2,
        action: () => {
          window.open(
            siteConfig.social.github,
            "_blank",
            "noopener,noreferrer",
          );
          closePalette();
        },
        keywords: ["github", "profile", "open", "source"],
      },
      {
        id: "action-open-linkedin",
        label: "Open LinkedIn Profile",
        category: "Actions",
        description: "linkedin.com/in/tushardevx01",
        shortcut: "↗",
        icon: LuArrowUpRight,
        action: () => {
          window.open(
            siteConfig.social.linkedin,
            "_blank",
            "noopener,noreferrer",
          );
          closePalette();
        },
        keywords: ["linkedin", "profile", "connect", "network"],
      },
    ],
    [navigateTo, copyEmail],
  );

  const filteredCommands = useMemo(() => {
    if (!search.trim()) return commands;
    const query = search.toLowerCase();
    return commands.filter((cmd) => {
      return (
        cmd.label.toLowerCase().includes(query) ||
        (cmd.description && cmd.description.toLowerCase().includes(query)) ||
        cmd.keywords.some((k) => k.toLowerCase().includes(query))
      );
    });
  }, [commands, search]);

  // Handle keyboard navigation within the list
  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey)) {
      e.preventDefault();
      isKeyboardNavRef.current = true;
      setSelectedIndex((prev) => (prev + 1) % (filteredCommands.length || 1));
    } else if (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
      e.preventDefault();
      isKeyboardNavRef.current = true;
      setSelectedIndex((prev) =>
        prev === 0 ? Math.max(0, filteredCommands.length - 1) : prev - 1,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
      }
    }
  };

  // Scroll selected item into visible viewport whenever selectedIndex changes with smooth animation
  useEffect(() => {
    if (!isOpen) return;
    const container = listRef.current;
    const item = itemRefs.current[selectedIndex];
    if (!container || !item) return;

    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    const containerTop = container.scrollTop;
    const containerHeight = container.clientHeight;
    const containerBottom = containerTop + containerHeight;
    const padding = 6;

    if (itemTop < containerTop + padding) {
      container.scrollTo({
        top: Math.max(0, itemTop - padding),
        behavior: "smooth",
      });
    } else if (itemBottom > containerBottom - padding) {
      container.scrollTo({
        top: itemBottom - containerHeight + padding,
        behavior: "smooth",
      });
    }
  }, [selectedIndex, isOpen, filteredCommands.length]);

  // Keep list scrolled to top and index at 0 when search query changes
  useEffect(() => {
    setSelectedIndex(0);
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [search]);

  // Clamp selectedIndex if filtered list shrinks
  useEffect(() => {
    if (
      filteredCommands.length > 0 &&
      selectedIndex >= filteredCommands.length
    ) {
      setSelectedIndex(filteredCommands.length - 1);
    }
  }, [filteredCommands.length, selectedIndex]);

  return (
    <>
      {/* Desktop visible search trigger */}
      <button
        onClick={openPalette}
        aria-label="Open Command Palette (Cmd + K)"
        className="hidden sm:inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-white/20 hover:border-white/45 bg-transparent hover:bg-white/5 text-neutral-300 hover:text-white font-mono text-xs transition-colors duration-200"
      >
        <LuSearch className="w-3.5 h-3.5 text-neutral-400" />
        <span className="text-[11px] font-medium tracking-wider text-neutral-300">
          SEARCH
        </span>
        <kbd className="px-1.5 py-0.5 rounded bg-black/40 border border-white/15 text-[10px] text-neutral-400 font-mono">
          ⌘K
        </kbd>
      </button>

      {/* Mobile visible search trigger */}
      <button
        onClick={openPalette}
        aria-label="Search"
        className="sm:hidden p-2 rounded-xl border border-white/20 hover:border-white/45 bg-transparent text-neutral-300 hover:text-white transition-colors duration-200"
      >
        <LuSearch className="w-4 h-4" />
      </button>

      {/* Modal Backdrop & Command Palette */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={closePalette}
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#09090b] border border-neutral-800 rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]"
            >
              {/* Input Bar */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-neutral-800 bg-[#0c0c10]">
                <span className="font-mono text-emerald-400 font-bold text-sm select-none">
                  &gt;
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  role="combobox"
                  aria-expanded={isOpen}
                  aria-autocomplete="list"
                  aria-controls="command-palette-list"
                  aria-activedescendant={
                    filteredCommands[selectedIndex]
                      ? `command-item-${filteredCommands[selectedIndex].id}`
                      : undefined
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Search or run a command... (work, notes, stack, contact, email)"
                  className="flex-1 bg-transparent border-none outline-none text-neutral-100 placeholder:text-neutral-500 font-mono text-xs sm:text-sm"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="text-neutral-500 hover:text-white text-xs"
                    aria-label="Clear query"
                  >
                    <LuX className="w-3.5 h-3.5" />
                  </button>
                )}
                <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-[10px] font-mono text-neutral-500">
                  ESC
                </kbd>
              </div>

              {/* Notification Toast for Actions */}
              {copiedNotification && (
                <div className="px-4 py-2 bg-emerald-950/40 border-b border-emerald-900/50 flex items-center gap-2 font-mono text-xs text-emerald-400">
                  <LuCheck className="w-3.5 h-3.5" />
                  <span>
                    Email copied to clipboard (thetushardev0@gmail.com)
                  </span>
                </div>
              )}

              {/* Command List */}
              <div
                id="command-palette-list"
                ref={listRef}
                role="listbox"
                aria-label="Commands"
                onMouseMove={() => {
                  isKeyboardNavRef.current = false;
                }}
                className="relative overflow-y-auto p-2 space-y-1 flex-1 text-xs font-mono"
              >
                {filteredCommands.length === 0 ? (
                  <div className="p-8 text-center text-neutral-500">
                    No matching commands found for &quot;{search}&quot;.
                  </div>
                ) : (
                  filteredCommands.map((cmd, index) => {
                    const isSelected = selectedIndex === index;
                    const Icon = cmd.icon;
                    return (
                      <button
                        key={cmd.id}
                        ref={(el) => {
                          itemRefs.current[index] = el;
                        }}
                        id={`command-item-${cmd.id}`}
                        role="option"
                        aria-selected={isSelected}
                        onClick={cmd.action}
                        onMouseMove={() => {
                          if (isKeyboardNavRef.current) {
                            isKeyboardNavRef.current = false;
                          }
                          if (selectedIndex !== index) {
                            setSelectedIndex(index);
                          }
                        }}
                        className="relative w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 select-none group focus:outline-none"
                      >
                        {isSelected && (
                          <motion.div
                            layoutId="activeCommandPill"
                            className="absolute inset-0 bg-neutral-800/90 border border-neutral-700/80 rounded-lg shadow-sm"
                            transition={{
                              type: "spring",
                              stiffness: 450,
                              damping: 35,
                            }}
                          />
                        )}

                        <div className="relative z-10 flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 flex-shrink-0 transition-colors duration-150 ${
                              isSelected
                                ? "text-emerald-400"
                                : "text-neutral-500 group-hover:text-neutral-400"
                            }`}
                          />
                          <div className="truncate">
                            <span
                              className={`block truncate transition-colors duration-150 ${
                                isSelected
                                  ? "text-white font-medium"
                                  : "text-neutral-200"
                              }`}
                            >
                              {cmd.label}
                            </span>
                            {cmd.description && (
                              <span
                                className={`text-[11px] block truncate transition-colors duration-150 ${
                                  isSelected
                                    ? "text-neutral-300"
                                    : "text-neutral-500"
                                }`}
                              >
                                {cmd.description}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="relative z-10 flex items-center gap-2 flex-shrink-0">
                          <span
                            className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded transition-colors duration-150 ${
                              isSelected
                                ? "text-emerald-400 bg-emerald-950/60 border border-emerald-800/50"
                                : "text-neutral-500 bg-neutral-900/80"
                            }`}
                          >
                            {cmd.category}
                          </span>
                          {isSelected && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.15 }}
                              className="text-xs text-emerald-400 font-mono font-bold"
                            >
                              ↵
                            </motion.span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Footer Helper */}
              <div className="px-4 py-2.5 border-t border-neutral-900 bg-[#0c0c10] flex items-center justify-between text-[11px] font-mono text-neutral-500">
                <div className="flex items-center gap-4">
                  <span>
                    <kbd className="text-neutral-400">↑↓</kbd> to navigate
                  </span>
                  <span>
                    <kbd className="text-neutral-400">↵</kbd> to select
                  </span>
                  <span>
                    <kbd className="text-neutral-400">esc</kbd> to close
                  </span>
                </div>
                <div className="flex items-center gap-2 text-neutral-500">
                  {filteredCommands.length > 0 && (
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {selectedIndex + 1} / {filteredCommands.length}
                    </span>
                  )}
                  <span className="hidden sm:inline text-neutral-600">
                    · ENGINEERING PALETTE
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
