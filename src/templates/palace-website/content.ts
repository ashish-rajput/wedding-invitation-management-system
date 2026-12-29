import { createEvent, createPage, type WebsiteContent } from "../../lib/websiteContent";

export const palaceContent: WebsiteContent = {
  title: "Ananya & Rishabh",
  details: { startsAt: "2027-11-20T11:00", mapUrl: "" },
  pages: [
    createPage("welcome", "Welcome", {
      kicker: "Together with their families",
      subtitle: "invite you to celebrate the wedding of",
      script: "Ananya & Rishabh",
      primary: "Two hearts, one beautiful beginning",
    }),
    createEvent("mehendi", {
      title: "Mehendi",
      primary: "Thursday, 18 November · 4:00 PM",
      secondary: "The Garden Lawns",
      footer: "Colourful and comfortable attire",
    }),
    createEvent("sangeet", {
      title: "Sangeet",
      primary: "Friday, 19 November · 7:00 PM",
      secondary: "The Crystal Room",
      footer: "Bring your dancing shoes",
    }),
    createEvent("wedding", {
      title: "Wedding ceremony",
      primary: "Saturday, 20 November · 11:00 AM",
      secondary: "Grand Ballroom",
      footer: "Traditional attire · Lunch to follow",
    }),
    createPage("venue", "Venue", {
      title: "The Leela Palace",
      subtitle: "Grand Ballroom",
      primary: "Civil Lines, Prayagraj",
      secondary: "Uttar Pradesh 211001",
      footer: "Valet parking available at the main entrance",
    }),
    createPage("closing", "Closing", {
      title: "We can't wait to see you",
      subtitle: "Your presence and blessings will make our day complete.",
      script: "With love",
      primary: "The Sharma & Mehta Families",
      secondary: "+91 98765 43210",
    }),
  ],
  fields: {
    welcome: [
      { field: "script", label: "Couple's names" },
      { field: "kicker", label: "Opening line" },
      { field: "subtitle", label: "Invitation line" },
      { field: "primary", label: "Tagline" },
      { field: "startsAt", label: "Wedding date and time (India)", type: "datetime-local" },
    ],
    venue: [
      { field: "title", label: "Venue name" },
      { field: "subtitle", label: "Hall or area" },
      { field: "primary", label: "Address" },
      { field: "secondary", label: "State and PIN code" },
      { field: "footer", label: "Arrival note (optional)" },
      { field: "mapUrl", label: "Google Maps link (optional)", type: "url" },
    ],
    closing: [
      { field: "title", label: "Heading" },
      { field: "subtitle", label: "Message" },
      { field: "script", label: "Sign-off" },
      { field: "primary", label: "From" },
      { field: "secondary", label: "Contact number (optional)" },
    ],
  },
  eventFields: [
    { field: "title", label: "Event name" },
    { field: "primary", label: "Date and time" },
    { field: "secondary", label: "Venue" },
    { field: "footer", label: "Note (optional)" },
  ],
  newEvent: () => ({ title: "New event" }),
};
