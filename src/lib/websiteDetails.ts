import type { InvitationPage, WebsiteDetails } from "../templates/types";

/** Reads the wedding time as India time, so countdowns match for guests abroad. */
export function weddingDate({ startsAt }: WebsiteDetails): Date | null {
  const date = new Date(`${startsAt}:00+05:30`);
  return startsAt && !Number.isNaN(date.getTime()) ? date : null;
}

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
