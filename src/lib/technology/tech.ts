import { techDefinitions } from "./tech-definitions";
import { techIcons, type TechIconKey } from "./tech-icons";
import type { TechVisual } from "@/types/tech";

export const resolveTechStackItem = (skill: {
  techKey: TechIconKey;
}): TechVisual => {
  const definition = techDefinitions[skill.techKey];
  const icon = techIcons[skill.techKey];

  return {
    name: definition?.name ?? skill.techKey,
    description:
      definition?.description ??
      `${skill.techKey} for modern engineering workflows`,
    color: definition?.color,
    icon: icon ?? techIcons.TypeScript,
  };
};
