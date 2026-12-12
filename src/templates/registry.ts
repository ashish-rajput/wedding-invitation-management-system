import PalaceTemplate from "./palace/PalaceTemplate";
import type { TemplateDefinition } from "./types";

export const templateRegistry: Record<string, TemplateDefinition> = {
  palace: {
    id: "palace",
    name: "Royal Palace",
    component: PalaceTemplate,
  },
};
