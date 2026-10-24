import type { Metadata } from "next";
import { ResumePage } from "@/features/resume/components/ResumePage";
import { resumeKeywords } from "@/features/resume/data/keywords";
import { buildPageMetadata } from "@/lib/seo/metadata";

import { getCredentialsCount } from "@/server/repositories/credentials";

export const revalidate = 60;

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Resume | Tushar Kanti Dey",
    description:
      "View and download Tushar Kanti Dey's professional resume. Full stack developer focused on scalable Next.js apps, product engineering, and premium UI delivery.",
    path: "/resume",
    keywords: resumeKeywords,
    image: "/resume/opengraph-image",
  }),
};

export default async function Resume() {
  const credentialCount = await getCredentialsCount();
  return <ResumePage credentialCount={credentialCount} />;
}
