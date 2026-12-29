import type { ComponentType } from "react";
import type { WebsiteContent } from "../lib/websiteContent";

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
  /** Website invitations only. */
  details?: WebsiteDetails;
};

export type WebsiteDetails = {
  /** Wedding date and time in India, as "YYYY-MM-DDTHH:mm". */
  startsAt?: string;
  /** Optional map link. Without one, the map button searches for the venue. */
  mapUrl?: string;
  /** Paths of uploaded photos. Empty shows an initial instead. */
  bridePhoto?: string;
  groomPhoto?: string;
};

export type InvitationTemplateProps = {
  page: InvitationPage;
};

export type WebsiteTemplateProps = {
  pages: InvitationPage[];
  details: WebsiteDetails;
  /** False while the opening doors are still closed. */
  isOpen: boolean;
  onOpen: () => void;
  /** True inside the editor. */
  isPreview?: boolean;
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

export type WebsiteTemplateDefinition = Omit<TemplateDefinition, "effect" | "component"> & {
  component: ComponentType<WebsiteTemplateProps>;
  content: WebsiteContent;
};

export type TemplateCategory = "pdf" | "website";
