"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  HiDownload,
  HiOutlineArrowsExpand,
  HiExternalLink,
} from "react-icons/hi";
import { SiteBackBar } from "@/components/layout/SiteBackBar";
import { nasalization } from "@/config/fonts";

const PDFViewer = dynamic(() => import("./PDFViewer"), { ssr: false });

export function ResumePage() {
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === previewRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange,
      );
    };
  }, []);

  const toggleFullscreen = async () => {
    const previewElement = previewRef.current;

    if (!previewElement) return;

    if (!document.fullscreenElement) {
      if (previewElement.requestFullscreen) {
        await previewElement.requestFullscreen();
      } else {
        const webkitElement = previewElement as HTMLDivElement & {
          webkitRequestFullscreen?: () => Promise<void>;
        };

        await webkitElement.webkitRequestFullscreen?.();
      }

      return;
    }

    if (document.exitFullscreen) {
      await document.exitFullscreen();
    } else {
      const webkitDocument = document as Document & {
        webkitExitFullscreen?: () => Promise<void>;
      };

      await webkitDocument.webkitExitFullscreen?.();
    }
  };

  const PDF_URL = "/docs/Resume.pdf";

  return (
    <div
      className={`min-h-screen bg-transparent text-foreground selection:bg-primary/20 ${nasalization.className}`}
    >
      <main className="container mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-16 sm:pb-20">
        <SiteBackBar
          href="/"
          label="Back to Home"
          className="pt-0 sm:pt-0 mb-6"
        />

        <motion.div
          className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10 sm:mb-12"
          initial={shouldReduceMotion ? false : { opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
        >
          <div className="text-center md:text-left">
            <p className="section-label text-primary mb-2">
              {"// Curriculum Vitae"}
            </p>
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-primary mb-2">
              Resume
            </h1>
            <p className="font-sans text-muted-foreground">
              A concise view of my experience, stack, and the product work I
              ship
            </p>
          </div>

          <div className="flex flex-wrap justify-center md:justify-end gap-3 sm:gap-4 w-full md:w-auto font-sans">
            <motion.button
              type="button"
              onClick={toggleFullscreen}
              data-cursor="button"
              data-sound="tap"
              className="group relative flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl overflow-hidden transition-colors duration-200 border border-border/80 bg-card/85 hover:border-secondary/60 hover:bg-secondary/10 text-sm sm:text-base w-full sm:w-auto shadow-sm backdrop-blur-md"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            >
              <HiOutlineArrowsExpand className="w-4 h-4 text-secondary relative z-10 pointer-events-none" />
              <span className="text-foreground font-medium relative z-10 pointer-events-none">
                {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              </span>
            </motion.button>

            <motion.a
              href={PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="external"
              data-sound="tap"
              className="group relative flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl overflow-hidden transition-colors duration-200 border border-border/80 bg-card/85 hover:border-secondary/60 hover:bg-secondary/10 text-sm sm:text-base w-full sm:w-auto shadow-sm backdrop-blur-md"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            >
              <HiExternalLink className="w-4 h-4 text-secondary pointer-events-none" />
              <span className="text-foreground font-medium pointer-events-none">
                Open in New Tab
              </span>
            </motion.a>

            <motion.a
              href={PDF_URL}
              download="Resume.pdf"
              data-cursor="button"
              data-sound="tap"
              className="btn-primary group relative flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl overflow-hidden transition-all duration-200 font-medium text-sm sm:text-base w-full sm:w-auto shadow-sm"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            >
              <HiDownload className="w-4 h-4 relative z-10 pointer-events-none" />
              <span className="relative z-10 pointer-events-none">
                Download PDF
              </span>
            </motion.a>
          </div>
        </motion.div>

        <motion.div
          className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/85 shadow-xl z-10"
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.45,
            delay: shouldReduceMotion ? 0 : 0.08,
          }}
        >
          <div
            ref={previewRef}
            className="pdf-container relative w-full overflow-hidden bg-white/95 rounded-3xl"
            style={{ height: "clamp(520px, 75vh, 800px)" }}
          >
            <PDFViewer pdfUrl={PDF_URL} />
          </div>
        </motion.div>
      </main>
    </div>
  );
}
