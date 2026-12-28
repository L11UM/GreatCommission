import { dateOf, nationFor, themeFor } from "./prayer";

const escapeText = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
const compact = (day: number) => dateOf(day).toISOString().slice(0, 10).replaceAll("-", "");

/** Calendar lines may hold 75 bytes at most. Longer ones continue on the next line after a space. */
function fold(line: string) {
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const character of line) {
    const size = Buffer.byteLength(character);
    if (bytes + size > 74) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += character;
    bytes += size;
  }
  return [...parts, current].join("\r\n ");
}

/** An all-day event for each date, so it lands on the right day in every time zone and never sets off an alarm. */
export function prayerCalendar(siteUrl: string, from: number, days: number) {
  const host = new URL(siteUrl).host;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Great Commission Network//Pray for the nations//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Pray for the nations",
    "REFRESH-INTERVAL;VALUE=DURATION:P1D",
    "X-PUBLISHED-TTL:P1D",
  ];
  for (let day = from; day < from + days; day++) {
    const nation = nationFor(day);
    const theme = themeFor(day);
    const url = `${siteUrl}/pray/${nation.slug}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:pray-${compact(day)}@${host}`,
      `DTSTAMP:${compact(from)}T000000Z`,
      `DTSTART;VALUE=DATE:${compact(day)}`,
      `DTEND;VALUE=DATE:${compact(day + 1)}`,
      `SUMMARY:${escapeText(`Pray for ${nation.inText}`)}`,
      `DESCRIPTION:${escapeText(`${theme.prayer(nation.inText)}\n\n“${theme.verse}” ${theme.reference}\n\n${url}`)}`,
      `URL:${url}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return `${lines.map(fold).join("\r\n")}\r\n`;
}
