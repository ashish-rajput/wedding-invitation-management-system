import IvoryGardenTemplate from "./ivory-garden/IvoryGardenTemplate";
import ModernVowsTemplate from "./modern-vows/ModernVowsTemplate";
import PalaceTemplate from "./palace/PalaceTemplate";
import PalaceWebsite from "./palace-website/PalaceWebsite";
import { palaceContent } from "./palace-website/content";
import RosePavilionWebsite from "./rose-pavilion/RosePavilionWebsite";
import { rosePavilionContent } from "./rose-pavilion/content";
import type { TemplateDefinition, WebsiteTemplateDefinition } from "./types";

/** Card designs, downloaded as a PDF or image. */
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

/** Website designs, published to a link. */
export const websiteRegistry: Record<string, WebsiteTemplateDefinition> = {
  "palace-website": {
    id: "palace-website",
    name: "Royal Palace",
    price: 49,
    salePrice: 0,
    component: PalaceWebsite,
    content: palaceContent,
  },
  "rose-pavilion": {
    id: "rose-pavilion",
    name: "Rose Pavilion",
    price: 49,
    salePrice: 0,
    component: RosePavilionWebsite,
    content: rosePavilionContent,
  },
};
