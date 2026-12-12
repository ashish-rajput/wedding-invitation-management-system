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

export type TemplateDefinition = {
  id: string;
  name: string;
  component: ComponentType<InvitationTemplateProps>;
};
