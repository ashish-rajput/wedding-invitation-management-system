const compact = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\s+/g, " ");
/** The calendar date in India, as YYYYMMDD. */
const indiaDay = (time: number) => compact(new Date(time + 5.5 * 3600_000)).slice(0, 8);

/** Downloads an all-day event the guest can add to their phone's calendar. */
export function downloadCalendarEvent({
  date,
  title,
  location,
}: {
  date: Date;
  title: string;
  location: string;
}) {
  const start = date.getTime();
  const data = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aarambh//Wedding//EN",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@aarambh.digital`,
    `DTSTAMP:${compact(new Date())}`,
    `DTSTART;VALUE=DATE:${indiaDay(start)}`,
    `DTEND;VALUE=DATE:${indiaDay(start + 24 * 3600_000)}`,
    `SUMMARY:${escapeText(title)}`,
    `LOCATION:${escapeText(location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([data], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "wedding-date.ics";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
