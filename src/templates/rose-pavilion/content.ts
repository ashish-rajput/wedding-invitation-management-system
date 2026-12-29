import { createEvent, createPage, isEvent, type WebsiteContent } from "../../lib/websiteContent";

export const rosePavilionContent: WebsiteContent = {
  title: "Ananya & Rishabh",
  details: {
    startsAt: "2027-11-20T19:00",
    mapUrl: "",
  },
  pages: [
    createPage("welcome", "Cover", {
      script: "Ananya & Rishabh",
      primary: "Ananya Sharma",
      secondary: "Rishabh Mehta",
      title: "From the Sharma family",
      subtitle: "The Wedding Invitation",
      kicker: "The wedding invitation of",
    }),
    createPage("family", "Invitation", {
      kicker: "From the bride’s family",
      title: "You’re Invited",
      subtitle: "Our family warmly invites you to celebrate the wedding of our daughter",
    }),
    createPage("couple", "Couple", { kicker: "Bride & Groom", title: "Meet the Couple" }),
    createPage("date", "Date", {
      kicker: "A little surprise",
      title: "Save the Date",
      subtitle: "Scratch the gold card to reveal our wedding date.",
      primary: "Udaipur",
    }),
    createPage("celebrations", "Programme", {
      kicker: "The wedding programme",
      title: "The Celebrations",
      subtitle:
        "Warm up your singing voice and bring your best dance moves. It won’t feel like a family wedding without you!",
    }),
    createEvent("bangles", {
      title: "Little Bangles, Big Blessings",
      subtitle: "Bangle Ceremony",
      primary: "2027-11-14T13:00",
    }),
    createEvent("kirtan", {
      subtitle: "Kirtan",
      primary: "2027-11-14T16:00",
    }),
    createEvent("sangeet", {
      subtitle: "Sangeet",
      primary: "2027-11-18T19:00",
      footer: "An Evening of Music & Masti",
    }),
    createEvent("haldi", {
      title: "Hues of Sunshine",
      subtitle: "Haldi",
      primary: "2027-11-19T09:00",
      footer: "A Day Dipped in Love & Colours",
    }),
    createEvent("mehendi", {
      title: "Ishq Da Rang",
      subtitle: "Mehendi",
      primary: "2027-11-19T12:00",
    }),
    createEvent("dholki", {
      title: "Dhol Te Desi Boliyan",
      subtitle: "Dholki Night",
      primary: "2027-11-19T20:00",
    }),
    createEvent("chooda", {
      title: "A Morning for the Bride",
      subtitle: "Chooda Ceremony",
      primary: "2027-11-20T09:00",
      footer: "Forever Starts Here",
    }),
    createEvent("wedding", {
      title: "Circle of Promises",
      subtitle: "Wedding Ceremony",
      primary: "2027-11-20T19:00",
    }),
    createPage("venue", "Venue", {
      kicker: "The venue",
      title: "The Lakeside Palace",
      primary: "Udaipur, Rajasthan",
    }),
    createPage("closing", "Closing", {
      kicker: "With love",
      title: "The Sharma Family",
      subtitle: "We can’t wait to celebrate with you.",
      script: "#TwoHeartsOneStory",
    }),
  ],
  fields: {
    welcome: [
      { field: "script", label: "Names on the closed gate" },
      { field: "primary", label: "Bride's full name" },
      { field: "secondary", label: "Groom's full name" },
      { field: "title", label: "Line above the closed gate" },
      { field: "subtitle", label: "Line below the names" },
      { field: "kicker", label: "Line after the gate opens" },
    ],
    family: [
      { field: "kicker", label: "Small heading" },
      { field: "title", label: "Heading" },
      { field: "subtitle", label: "Message", type: "textarea" },
    ],
    couple: [
      { field: "bridePhoto", label: "Bride's photo", type: "photo" },
      { field: "groomPhoto", label: "Groom's photo", type: "photo" },
      { field: "kicker", label: "Small heading" },
      { field: "title", label: "Heading" },
    ],
    date: [
      { field: "startsAt", label: "Wedding date and time (India)", type: "datetime-local" },
      { field: "primary", label: "City" },
      { field: "kicker", label: "Small heading" },
      { field: "title", label: "Heading" },
      { field: "subtitle", label: "Message", type: "textarea" },
    ],
    celebrations: [
      { field: "kicker", label: "Small heading" },
      { field: "title", label: "Heading" },
      { field: "subtitle", label: "Message", type: "textarea" },
    ],
    venue: [
      { field: "kicker", label: "Small heading" },
      { field: "title", label: "Venue name" },
      { field: "primary", label: "Address or city" },
      { field: "mapUrl", label: "Google Maps link (optional)", type: "url" },
    ],
    closing: [
      { field: "kicker", label: "Sign-off" },
      { field: "title", label: "From" },
      { field: "subtitle", label: "Message", type: "textarea" },
      { field: "script", label: "Wedding hashtag (optional)" },
    ],
  },
  eventFields: [
    { field: "subtitle", label: "Ceremony" },
    { field: "title", label: "Fun name (optional)" },
    { field: "primary", label: "Date and time", type: "datetime-local" },
    { field: "footer", label: "Title for this date (optional)" },
  ],
  // Start on the date of the last event, so the new one is easy to find.
  newEvent: (pages) => ({
    subtitle: "New event",
    primary: pages.filter(isEvent).at(-1)?.primary ?? "",
  }),
};
