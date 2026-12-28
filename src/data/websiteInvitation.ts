import type { Invitation, InvitationPage } from "../templates/types";

type Field = keyof Omit<InvitationPage, "id" | "label">;

const emptyPage: InvitationPage = {
  id: "",
  label: "",
  kicker: "",
  title: "",
  subtitle: "",
  script: "",
  primary: "",
  secondary: "",
  footer: "",
};

export const isEvent = (page: InvitationPage) => page.id.startsWith("event-");

export const newEvent = (id: string, content: Partial<InvitationPage> = {}): InvitationPage => ({
  ...emptyPage,
  label: "Event",
  title: "New event",
  ...content,
  id: `event-${id}`,
});

const eventFields: [Field, string][] = [
  ["title", "Event name"],
  ["primary", "Date and time"],
  ["secondary", "Venue"],
  ["footer", "Note (optional)"],
];

const sectionFields: Record<string, [Field, string][]> = {
  welcome: [
    ["script", "Couple's names"],
    ["kicker", "Opening line"],
    ["subtitle", "Invitation line"],
    ["primary", "Tagline"],
  ],
  venue: [
    ["title", "Venue name"],
    ["subtitle", "Hall or area"],
    ["primary", "Address"],
    ["secondary", "State and PIN code"],
    ["footer", "Arrival note (optional)"],
  ],
  closing: [
    ["title", "Heading"],
    ["subtitle", "Message"],
    ["script", "Sign-off"],
    ["primary", "From"],
    ["secondary", "Contact number (optional)"],
  ],
};

/** The fields each section of a website shows, in order. */
export const fieldsFor = (page: InvitationPage) =>
  isEvent(page) ? eventFields : (sectionFields[page.id] ?? []);

export const initialWebsiteInvitation: Omit<Invitation, "templateId"> = {
  id: "ananya-rishabh",
  title: "Ananya & Rishabh",
  details: { startsAt: "2027-11-20T11:00", mapUrl: "" },
  pages: [
    {
      ...emptyPage,
      id: "welcome",
      label: "Welcome",
      kicker: "Together with their families",
      subtitle: "invite you to celebrate the wedding of",
      script: "Ananya & Rishabh",
      primary: "Two hearts, one beautiful beginning",
    },
    newEvent("mehendi", {
      title: "Mehendi",
      primary: "Thursday, 18 November · 4:00 PM",
      secondary: "The Garden Lawns",
      footer: "Colourful and comfortable attire",
    }),
    newEvent("sangeet", {
      title: "Sangeet",
      primary: "Friday, 19 November · 7:00 PM",
      secondary: "The Crystal Room",
      footer: "Bring your dancing shoes",
    }),
    newEvent("wedding", {
      title: "Wedding ceremony",
      primary: "Saturday, 20 November · 11:00 AM",
      secondary: "Grand Ballroom",
      footer: "Traditional attire · Lunch to follow",
    }),
    {
      ...emptyPage,
      id: "venue",
      label: "Venue",
      title: "The Leela Palace",
      subtitle: "Grand Ballroom",
      primary: "Civil Lines, Prayagraj",
      secondary: "Uttar Pradesh 211001",
      footer: "Valet parking available at the main entrance",
    },
    {
      ...emptyPage,
      id: "closing",
      label: "Closing",
      title: "We can't wait to see you",
      subtitle: "Your presence and blessings will make our day complete.",
      script: "With love",
      primary: "The Sharma & Mehta Families",
      secondary: "+91 98765 43210",
    },
  ],
};
