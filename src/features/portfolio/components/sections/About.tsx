"use client";

import type { CSSProperties, JSX } from "react";

import { AnimatedGlyph } from "@/components/ui/AnimatedGlyph";
import { LinkPreview } from "@/components/ui/LinkPreview";
import { NoteCallout } from "@/components/ui/NoteCallout";
import { mono, nasalization } from "@/config/fonts";
import { selfData } from "@/config/profile";
import { AvatarMorph } from "@/features/portfolio/components/AvatarMorph";

export const About = (): JSX.Element => {
  const locationLabel = `${selfData.current_location.city}, ${selfData.current_location.state}`;
  const mapsQuery = [
    selfData.current_location.city,
    selfData.current_location.state,
    selfData.current_location.country,
  ]
    .map((part) => encodeURIComponent(part))
    .join("+");

  return (
    <section
      id="about"
      aria-label="About Tushar Kanti Dey"
      className="relative mx-auto max-w-6xl scroll-mt-24 overflow-x-clip py-24"
    >
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title Section */}
        <div className="rise mb-14 space-y-3">
          <p className={`${mono.className} section-label text-primary/85`}>
            {"// Identity & Systems"}
          </p>
          <h2
            className={`${nasalization.className} text-3xl font-bold text-foreground sm:text-4xl md:text-5xl`}
          >
            Systems That <span className="text-primary">Endure.</span>
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            End-to-end engineering — from interface to infrastructure.
          </p>
        </div>

        <div className="grid items-start gap-12 md:grid-cols-12 lg:gap-14">
          {/* Interactive WebGL2 AvatarMorph Portrait + Handwritten NoteCallout */}
          <div
            className="rise flex flex-col items-center md:col-span-5 md:items-start"
            style={{ "--rise-delay": "60ms" } as CSSProperties}
          >
            <div className="w-full max-w-md space-y-3">
              <div className="flex justify-end pr-2">
                <NoteCallout
                  text="friendly neighborhood systems engineer"
                  arrowDirection="bottom-left"
                  fadeOnScroll={false}
                />
              </div>

              <AvatarMorph
                src="/images/me.png"
                alt="Tushar Kanti Dey, Full Stack Developer and DevOps Engineer"
                width={448}
                height={448}
                className="aspect-square w-full"
              />
            </div>
          </div>

          {/* Editorial Bio + Gooey LinkPreview Cards */}
          <div className="space-y-7 md:col-span-7">
            <div className="space-y-5 leading-relaxed">
              {selfData.about.map((paragraph, index) => (
                <p
                  key={index}
                  className="rise text-sm leading-relaxed text-foreground/85 sm:text-base"
                  style={
                    {
                      "--rise-delay": `${90 + index * 55}ms`,
                    } as CSSProperties
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div
              className="rise rounded-2xl border border-border/80 bg-card/85 p-4 shadow-sm backdrop-blur-md sm:p-5"
              style={{ "--rise-delay": "360ms" } as CSSProperties}
            >
              <p
                className={`${mono.className} mb-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground`}
              >
                Coordinates & Affiliations
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs sm:text-sm">
                <LinkPreview
                  href={`https://www.google.com/maps/place/${mapsQuery}`}
                  title={`${selfData.current_location.city}, India`}
                  subtitle="GMT+5:30 • Engineering base"
                  meta="Base"
                  className="rounded-full border border-border/80 bg-background/70 px-3.5 py-2 hover:border-primary/50"
                >
                  <AnimatedGlyph
                    name="arrow-up-right"
                    className="h-3.5 w-3.5 text-primary"
                  />
                  <span>{locationLabel}</span>
                </LinkPreview>

                <LinkPreview
                  href="https://azmth.in/"
                  title="AZMTH Engineering"
                  subtitle="Full Stack Engineer — production systems & CI/CD"
                  meta="2024–2026"
                  className="rounded-full border border-border/80 bg-background/70 px-3.5 py-2 hover:border-primary/50"
                >
                  <AnimatedGlyph
                    name="work"
                    className="h-3.5 w-3.5 text-secondary"
                  />
                  <span>AZMTH</span>
                </LinkPreview>

                <LinkPreview
                  href="https://cycoders.in"
                  title="CYCODERS Platform"
                  subtitle="Co-Tech Lead — architecture & mentoring"
                  meta="2025–Now"
                  className="rounded-full border border-border/80 bg-background/70 px-3.5 py-2 hover:border-primary/50"
                >
                  <AnimatedGlyph
                    name="spider"
                    className="h-3.5 w-3.5 text-primary"
                  />
                  <span>CYCODERS</span>
                </LinkPreview>

                <LinkPreview
                  href="/#contact"
                  title="Direct Transmission"
                  subtitle={selfData.email}
                  meta="Contact"
                  external={false}
                  className="rounded-full border border-primary/40 bg-primary/10 px-3.5 py-2 text-foreground hover:border-primary/70 hover:bg-primary/15"
                >
                  <AnimatedGlyph
                    name="arrow"
                    className="h-3.5 w-3.5 text-primary"
                  />
                  <span>Get in touch</span>
                </LinkPreview>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
