import type { ComponentType } from "react";

export type InvitationPage = {
  id: string;
  label: string;
  kicker: string;
  title: string;
  subtitle: string;
  script: string;
  primary: string;
  secondary: string;
  footer: string;
};

export type Invitation = {
  id: string;
  title: string;
  templateId: string;
  pages: InvitationPage[];
};

export type InvitationTemplateProps = {
  page: InvitationPage;
};

/** Ambient animation shown over the card in the studio. */
export type TemplateEffect = "sparks" | "petals" | "glitter";

export type TemplateDefinition = {
  id: string;
  name: string;
  /** Regular price in rupees. */
  price: number;
  /** What customers pay now, in rupees. */
  salePrice: number;
  effect: TemplateEffect;
  component: ComponentType<InvitationTemplateProps>;
};
