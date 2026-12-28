"use client";

import { motion } from "motion/react";

import { TechBadge } from "@/components/technology/TechBadge";
import { mono } from "@/config/fonts";
import type { Skill } from "@/features/portfolio/data/skillsTiers";
import { resolveTechStackItem } from "@/lib/technology/tech";
import type { TechBadgeSize } from "@/types/tech";

interface SkillCategoryCardProps {
  title: string;
  skills: Skill[];
  categoryDelay?: number;
  size?: TechBadgeSize;
}

export const SkillCategoryCard = ({
  title,
  skills,
  categoryDelay = 0,
  size = "md",
}: SkillCategoryCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ delay: categoryDelay }}
      viewport={{ once: true, margin: "-50px" }}
      className="space-y-3 rounded-2xl border border-border/80 bg-card/85 p-4 shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/40 sm:p-5"
    >
      <p
        className={`${mono.className} inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-card-foreground`}
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-primary"
        />
        <span>{title}</span>
      </p>
      <div className="flex flex-wrap gap-2.5">
        {skills.map((skill, idx) => (
          <TechBadge
            key={skill.techKey}
            tech={resolveTechStackItem(skill)}
            size={size}
            delay={categoryDelay + idx * 0.02}
          />
        ))}
      </div>
    </motion.div>
  );
};
