/**
 * HomePageShell
 *
 * Renders the portfolio sections directly without a blocking JS preloader so
 * SSR content stays immediately visible beneath the non-blocking IntroSplash.
 */

"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";

import { Hero } from "@/features/portfolio/components/sections/Hero";

// Lazy-load below-the-fold sections for faster initial paint
const About = dynamic(() =>
  import("@/features/portfolio/components/sections/About").then(
    (mod) => mod.About,
  ),
);
const Experience = dynamic(() =>
  import("@/features/portfolio/components/sections/Experience").then(
    (mod) => mod.Experience,
  ),
);
const Skills = dynamic(() =>
  import("@/features/portfolio/components/sections/Skills").then(
    (mod) => mod.Skills,
  ),
);
const Projects = dynamic(() =>
  import("@/features/case-studies/components/Projects").then(
    (mod) => mod.Projects,
  ),
);
const DevOps = dynamic(() =>
  import("@/features/portfolio/components/sections/DevOps").then(
    (mod) => mod.DevOps,
  ),
);
const Contact = dynamic(() =>
  import("@/features/contact/components/Contact").then((mod) => mod.Contact),
);

export function HomePageShell() {
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const id = window.location.hash.slice(1);
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          const navOffset = 80;
          const elementPosition = el.getBoundingClientRect().top;
          const offsetPosition =
            elementPosition + window.pageYOffset - navOffset;
          window.scrollTo({
            top: Math.max(0, offsetPosition),
            behavior: "smooth",
          });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-transparent text-foreground">
      <main>
        <Hero />
        <About />
        <Projects />
        <DevOps />
        <div id="work">
          <Skills />
        </div>
        <Experience />
        <Contact />
      </main>
    </div>
  );
}
