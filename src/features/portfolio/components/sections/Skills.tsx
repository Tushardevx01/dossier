"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { mono, nasalization } from "@/config/fonts";
import { SkillTierBlock } from "@/features/portfolio/components/sections/skills/SkillTierBlock";
import {
  additionalStack,
  primaryStack,
  supportingStack,
} from "@/features/portfolio/data/skillsTiers";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export const Skills = () => {
  const { ref, isInView } = useScrollAnimation({
    once: true,
    margin: "-80px",
    amount: 0.1,
  });
  const [showAdditional, setShowAdditional] = useState(false);

  return (
    <section
      id="tech"
      ref={ref}
      className="relative scroll-mt-24 overflow-x-clip py-24"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mb-16 space-y-2"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
        >
          <p className={`${mono.className} section-label text-primary`}>
            {"// Architecture Stack"}
          </p>
          <h2
            className={`${nasalization.className} text-4xl font-bold text-foreground md:text-5xl lg:text-6xl`}
          >
            Technology <span className="text-primary">Matrix.</span>
          </h2>
          <p className="max-w-2xl text-base text-muted-foreground">
            Technologies grouped by architecture layer, with each tool tied to
            an operational use case.
          </p>
        </motion.div>

        <div className="space-y-16">
          <SkillTierBlock
            label="Primary Stack"
            description="Core production-level technologies I actively build systems with"
            categories={primaryStack}
            badgeSize="lg"
            tierDelay={0.1}
          />

          <SkillTierBlock
            label="Supporting Tools"
            description="Regular operational tools for deployment, architecture, and workflow"
            categories={supportingStack}
            badgeSize="md"
            tierDelay={0.3}
          />

          <motion.div
            className="space-y-6"
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <button
              type="button"
              onClick={() => setShowAdditional((prev) => !prev)}
              data-cursor="button"
              data-sound={showAdditional ? "close" : "open"}
              className="group inline-flex items-center gap-2 rounded-lg border border-border/80 bg-card/90 px-5 py-3 text-sm font-medium text-foreground shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-expanded={showAdditional}
              aria-controls="additional-tech-stack"
            >
              <span>
                {showAdditional ? "Hide" : "View"} Additional Technologies
              </span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-200 motion-reduce:transition-none ${
                  showAdditional ? "rotate-180" : "rotate-0"
                }`}
                aria-hidden="true"
              >
                <polyline points="4 6 8 10 12 6" />
              </svg>
            </button>

            <AnimatePresence>
              {showAdditional && (
                <motion.div
                  id="additional-tech-stack"
                  key="additional-stack"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                >
                  <SkillTierBlock
                    label="Broader Experience"
                    description="Additional technologies from exploration and specialized domains"
                    categories={additionalStack}
                    badgeSize="sm"
                    tierDelay={0}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
