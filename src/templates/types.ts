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
  /** Fallback only: the live prices come from the Supabase templates table. Rupees. */
  price: number;
  /** Fallback sale price, in rupees. */
  salePrice: number;
  effect: TemplateEffect;
  component: ComponentType<InvitationTemplateProps>;
};
