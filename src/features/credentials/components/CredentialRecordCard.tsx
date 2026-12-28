"use client";

import Link from "next/link";
import { LuAward, LuCalendar, LuArrowUpRight } from "react-icons/lu";
import type { Credential } from "@/server/db/schema";
import {
  slugifyTitle,
  formatCardDate,
} from "@/features/credentials/lib/credential-utils";
import { stripMarkdown } from "@/lib/markdown";
import { CardCertificatePreviewWrapper } from "./CardCertificatePreviewWrapper";

interface CredentialRecordCardProps {
  credential: Credential;
  index?: number;
}

export function CredentialRecordCard({
  credential,
}: CredentialRecordCardProps) {
  const credSlug = credential.slug || slugifyTitle(credential.title);
  const formattedDate = formatCardDate(credential.issueDate);

  const rawDescription = credential.description
    ? stripMarkdown(credential.description)
    : "";
  const cleanDescription = rawDescription
    .replace(/^(Overview|About|Summary)\s+/i, "")
    .trim();

  return (
    <Link
      href={`/credentials/${credSlug}`}
      transitionTypes={["nav-forward"]}
      data-cursor="link"
      data-sound="tap"
      className="group/card relative flex flex-col rounded-2xl border border-dashed border-border/80 bg-card/85 text-card-foreground shadow-sm backdrop-blur-md hover:border-primary/50 hover:shadow-md transition-colors duration-200 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Top Half: Certificate Asset Preview */}
      <div className="w-full">
        <CardCertificatePreviewWrapper credential={credential} />
      </div>

      {/* Bottom Half: Content & Metadata */}
      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
        <div>
          <h3 className="text-xl sm:text-2xl font-serif text-card-foreground group-hover/card:text-primary transition-colors leading-snug">
            {credential.title}
          </h3>

          {credential.issuer && (
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground mt-2">
              <LuAward className="w-4 h-4 text-muted-foreground shrink-0" />
              <span>{credential.issuer}</span>
            </div>
          )}

          {cleanDescription && (
            <p className="text-sm text-muted-foreground leading-relaxed mt-4 line-clamp-2">
              {cleanDescription}
            </p>
          )}
        </div>

        {/* Footer Row: Date & "Show Credential ↗" */}
        <div className="mt-6 pt-4 border-t border-border/80 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <LuCalendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span>{formattedDate}</span>
          </div>

          <div className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-foreground group-hover/card:text-primary transition-colors">
            <span>Show Credential</span>
            <LuArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}
