/**
 * HomePageShell
 *
 * Client wrapper that handles the preloader → content transition.
 * Extracted from (main)/page.tsx so the route file stays minimal
 * and this component owns the only client-side state on the page.
 */

"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Background } from "@/components/layout/Background";
import { PreLoader } from "@/components/layout/PreLoader";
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

const PRELOADER_DURATION_MS = 1500;

export function HomePageShell({
  credentialCount,
}: { credentialCount?: number } = {}) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), PRELOADER_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading && typeof window !== "undefined" && window.location.hash) {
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
  }, [loading]);

  if (loading) return <PreLoader />;

  return (
    <div className="min-h-screen relative">
      <Background />
      <Navbar credentialCount={credentialCount} />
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
      <Footer />
    </div>
  );
}
