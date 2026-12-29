import type { InvitationPage, WebsiteDetails } from "../templates/types";

export type PageField = keyof Omit<InvitationPage, "id" | "label">;

export type WebsiteField = {
  /** Date, map and photo fields are stored in the invitation's details, the rest in its page. */
  field: PageField | keyof WebsiteDetails;
  label: string;
  type?: "text" | "datetime-local" | "url" | "textarea" | "photo";
};

/** The sample text of a website design, and what its editor offers for each section. */
export type WebsiteContent = {
  title: string;
  details: WebsiteDetails;
  pages: InvitationPage[];
  fields: Record<string, WebsiteField[]>;
  eventFields: WebsiteField[];
  /** Text for a newly added event. */
  newEvent: (pages: InvitationPage[]) => Partial<InvitationPage>;
};

export const createPage = (
  id: string,
  label: string,
  content: Partial<InvitationPage>,
): InvitationPage => ({
  kicker: "",
  title: "",
  subtitle: "",
  script: "",
  primary: "",
  secondary: "",
  footer: "",
  ...content,
  id,
  label,
});

export const createEvent = (id: string, content: Partial<InvitationPage>) =>
  createPage(`event-${id}`, "Event", content);

export const isEvent = (page: InvitationPage) => page.id.startsWith("event-");
