import IvoryGardenTemplate from "./ivory-garden/IvoryGardenTemplate";
import ModernVowsTemplate from "./modern-vows/ModernVowsTemplate";
import PalaceTemplate from "./palace/PalaceTemplate";
import type { TemplateDefinition } from "./types";

export const templateRegistry: Record<string, TemplateDefinition> = {
  palace: {
    id: "palace",
    name: "Royal Palace",
    component: PalaceTemplate,
  },
  "ivory-garden": {
    id: "ivory-garden",
    name: "Ivory Garden",
    component: IvoryGardenTemplate,
  },
  "modern-vows": {
    id: "modern-vows",
    name: "Modern Vows",
    component: ModernVowsTemplate,
  },
};
