import { mono, nasalization } from "@/config/fonts";
import { ExperienceCard } from "@/features/portfolio/components/ExperienceCard";
import { experienceData } from "@/features/portfolio/data/experience";

export function Experience() {
  return (
    <section
      id="experience"
      className="relative mx-auto max-w-6xl scroll-mt-24 overflow-x-clip py-24"
    >
      <div className="container mx-auto max-w-4xl px-4">
        <div className="mb-14 space-y-3 text-center">
          <p className={`${mono.className} section-label text-primary`}>
            {"// Career Timeline"}
          </p>
          <h2
            className={`${nasalization.className} text-4xl font-bold text-foreground md:text-5xl`}
          >
            Engineering <span className="text-primary">Track Record.</span>
          </h2>
          <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
            Roles where I owned delivery from architecture to deployment.
          </p>
        </div>

        <div className="relative">
          {/* Continuous crimson/cobalt timeline spine */}
          <div
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-2 hidden w-px bg-gradient-to-b from-primary/60 via-secondary/40 to-transparent sm:block"
          />

          <div className="space-y-10">
            {experienceData.map((exp, index) => (
              <ExperienceCard
                key={`${exp.company}-${index}`}
                role={exp.role}
                year={exp.year}
                impactSummary={exp.impactSummary}
                description={exp.description}
                company={exp.company}
                technologies={exp.technologies}
                url={exp.url}
                index={index}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
