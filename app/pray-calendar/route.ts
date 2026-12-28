import { prayerCalendar } from "@/lib/calendar";
import { siteUrl } from "@/lib/env";
import { utcToday } from "@/lib/prayer";

export const revalidate = 3600;

/** A calendar that phones and calendar apps subscribe to. It covers a year and renews itself. */
export function GET() {
  return new Response(prayerCalendar(siteUrl, utcToday() - 7, 372), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="pray-for-the-nations.ics"' },
  });
}
