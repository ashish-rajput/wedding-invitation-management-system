import type { InvitationPage, WebsiteDetails } from "../templates/types";

/** Reads a "YYYY-MM-DDTHH:mm" value as India time, so it matches for guests abroad. */
export function indiaTime(value?: string): Date | null {
  const date = new Date(`${value}:00+05:30`);
  return value && !Number.isNaN(date.getTime()) ? date : null;
}

export const formatIndia = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "Asia/Kolkata" }).format(date);

export const isMapUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

/** The couple's own map link, or a Google Maps search for the venue. */
export function mapLink({ mapUrl }: WebsiteDetails, venue?: InvitationPage): string | null {
  if (mapUrl && isMapUrl(mapUrl)) return mapUrl;
  const place = [venue?.title, venue?.primary, venue?.secondary].filter(Boolean).join(", ");
  return place
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
    : null;
}
