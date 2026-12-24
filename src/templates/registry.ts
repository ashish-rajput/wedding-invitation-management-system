import IvoryGardenTemplate from "./ivory-garden/IvoryGardenTemplate";
import ModernVowsTemplate from "./modern-vows/ModernVowsTemplate";
import PalaceTemplate from "./palace/PalaceTemplate";
import type { TemplateDefinition } from "./types";

export const templateRegistry: Record<string, TemplateDefinition> = {
  palace: {
    id: "palace",
    name: "Royal Palace",
    price: 49,
    salePrice: 0,
    effect: "sparks",
    component: PalaceTemplate,
  },
  "ivory-garden": {
    id: "ivory-garden",
    name: "Ivory Garden",
    price: 49,
    salePrice: 0,
    effect: "petals",
    component: IvoryGardenTemplate,
  },
  "modern-vows": {
    id: "modern-vows",
    name: "Modern Vows",
    price: 49,
    salePrice: 0,
    effect: "glitter",
    component: ModernVowsTemplate,
  },
};
