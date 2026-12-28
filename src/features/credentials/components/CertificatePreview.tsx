"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { LuFileText, LuExternalLink } from "react-icons/lu";
import type { Credential } from "@/server/db/schema";
import {
  isImageCredentialAsset,
  resolveCredentialAssetUrl,
} from "@/features/credentials/lib/credential-utils";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure PDF.js worker from local route
if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = "/api/pdf-worker";
}

interface CertificatePreviewProps {
  credential: Credential;
}

export function CertificatePreview({ credential }: CertificatePreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(640);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const displayImage = isImageCredentialAsset(credential.objectLink)
    ? resolveCredentialAssetUrl(credential.id, credential.objectLink, true)
    : null;

  const originalDocumentUrl = resolveCredentialAssetUrl(
    credential.id,
    credential.objectLink,
    false,
  );

  // Use same-origin inline download URL for PDF to guarantee zero CORS issues
  const pdfUrl = credential.objectLink
    ? `/api/credentials/${credential.id}/download?inline=true`
    : null;

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateWidth = () => {
      if (node) {
        const available = node.getBoundingClientRect().width;
        setContainerWidth(Math.floor(available));
      }
    };

    updateWidth();
    if (typeof ResizeObserver !== "function") return;

    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const pageWidth = Math.max(Math.min(containerWidth - 32, 660), 240);

  return (
    <div
      ref={containerRef}
      className="w-full rounded-xl border border-border/80 bg-card/70 p-4 sm:p-6 md:p-8 flex items-center justify-center shadow-sm transition-colors duration-200 hover:border-primary/40"
    >
      {displayImage ? (
        <div className="flex items-center justify-center w-full">
          <img
            src={displayImage}
            alt={credential.title}
            className="w-auto max-w-full max-h-[520px] object-contain rounded-lg border border-border/80 shadow-xl mx-auto"
            loading="eager"
          />
        </div>
      ) : pdfUrl && !pdfError ? (
        <div className="flex flex-col items-center justify-center w-full overflow-hidden">
          <Document
            file={pdfUrl}
            onLoadError={(err) => {
              setPdfError(err.message || "Failed to load PDF preview");
            }}
            loading={
              <div
                style={{ height: Math.round(pageWidth * 0.707) }}
                className="w-full max-w-[660px] rounded-lg border border-border/80 bg-muted/60 flex flex-col items-center justify-center gap-3 animate-pulse"
              >
                <div className="w-7 h-7 rounded-full border-2 border-border border-t-primary animate-spin" />
                <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                  Rendering Certificate...
                </span>
              </div>
            }
          >
            <div className="rounded-lg border border-border/80 shadow-xl overflow-hidden bg-white">
              <Page
                pageNumber={1}
                width={pageWidth}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                className="block mx-auto max-w-full"
              />
            </div>
          </Document>
        </div>
      ) : (
        <div className="w-full aspect-[16/10] max-w-[660px] rounded-lg border border-border/80 bg-card/90 p-8 flex flex-col items-center justify-center text-center">
          <LuFileText className="w-10 h-10 text-muted-foreground mb-3" />
          <div className="text-xs font-mono uppercase tracking-widest text-foreground/85 mb-2">
            OFFICIAL CERTIFICATE RECORD
          </div>
          <p className="text-xs font-mono text-muted-foreground max-w-sm mb-4">
            {credential.objectLink
              ? "Interactive preview unavailable in this browser view."
              : "Certificate file is not currently archived in object storage."}
          </p>
          {originalDocumentUrl && (
            <a
              href={originalDocumentUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="external"
              data-sound="tap"
              className="inline-flex items-center gap-2 text-xs font-mono text-foreground hover:text-primary px-4 py-2 rounded-md border border-border/80 hover:border-primary/50 bg-muted/70 transition-colors"
            >
              <span>Open Original Document</span>
              <LuExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
