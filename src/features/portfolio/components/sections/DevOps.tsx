"use client";

import { motion } from "motion/react";

import { mono, nasalization } from "@/config/fonts";
import { DevopsMetrics } from "@/features/portfolio/components/sections/devops/DevopsMetrics";
import { DevopsRuntimePanel } from "@/features/portfolio/components/sections/devops/DevopsRuntimePanel";
import { useSystemStatus } from "@/features/portfolio/hooks/useSystemStatus";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export const DevOps = () => {
  const { ref, isInView } = useScrollAnimation({
    once: true,
    margin: "-80px",
    amount: 0.15,
  });
  const { telemetry, logs } = useSystemStatus();

  return (
    <section
      id="devops"
      ref={ref}
      className="relative scroll-mt-24 overflow-x-clip py-24"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mb-12 flex flex-wrap items-end justify-between gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
        >
          <div className="space-y-2">
            <p className={`${mono.className} section-label text-primary`}>
              {"// Production Telemetry"}
            </p>
            <h2
              className={`${nasalization.className} text-3xl font-bold text-foreground sm:text-4xl md:text-5xl`}
            >
              Production Control <span className="text-primary">Center.</span>
            </h2>
            <p className={`${mono.className} text-sm text-muted-foreground`}>
              Live System Dashboard • deployment telemetry, incident traces, and
              service-state visibility.
            </p>
          </div>

          <div
            className={`${mono.className} inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/85 px-3.5 py-1.5 text-xs text-foreground shadow-sm backdrop-blur-md`}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]"
            />
            <span>Telemetry Stream Active</span>
          </div>
        </motion.div>

        {/* Always-dark obsidian technical island preserved across both themes */}
        <motion.div
          className="surface-terminal devops-container rounded-2xl border p-4 shadow-2xl sm:p-5 lg:p-6"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.65, delay: 0.15, ease: "easeOut" }}
        >
          <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-[1.02fr_1.18fr]">
            <DevopsMetrics telemetry={telemetry} />
            <DevopsRuntimePanel logs={logs} />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
