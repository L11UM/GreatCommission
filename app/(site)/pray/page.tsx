import type { Metadata } from "next";
import { NationsWall } from "@/components/nations-wall";
import { DispatchBand } from "@/components/signup";
import { ThisWeek, TodayPrayer } from "@/components/today";
import { siteUrl } from "@/lib/env";
import { utcToday } from "@/lib/prayer";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Pray for the nations",
  description: "A different nation to pray for every day, with a verse and a short prayer. Add it to your calendar and pray through the world.",
  alternates: { canonical: "/pray" },
};

export default function Pray() {
  const today = utcToday();
  const feed = `${siteUrl.replace(/^https?:/, "webcal:")}/pray-calendar`;
  return (
    <>
      <h1 className="page pt-10 text-[length:var(--text-section)] md:pt-14">Pray for the nations</h1>
      <div className="page pt-6"><TodayPrayer serverDay={today} /></div>

      <section aria-labelledby="calendar" className="mt-20 bg-ivory py-12 md:py-16">
        <div className="page grid gap-x-12 gap-y-6 md:grid-cols-12">
          <div className="md:col-span-6">
            <h2 id="calendar" className="text-[length:var(--text-title)]">Make it a daily habit</h2>
            <p className="mt-4 max-w-[34rem]">
              Add the prayer calendar to your phone. Each day it shows one nation and a short prayer, with no account and no
              email. In 193 days you’ll have prayed through the whole list.
            </p>
          </div>
          <ul className="space-y-3 self-end md:col-span-6">
            <li><a className="button" href={feed}>Add to iPhone, Mac or Outlook</a></li>
            <li><a className="button button-plain" rel="noopener" href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feed)}`}>Add to Google Calendar</a></li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="week" className="page mt-20">
        <h2 id="week" className="front mb-4 text-[length:var(--text-section)]">The next six days</h2>
        <ThisWeek serverDay={today} />
      </section>

      <section aria-labelledby="all" className="mt-20 bg-forest py-14 text-paper md:py-20">
        <div className="page">
          <h2 id="all" className="text-[length:var(--text-title)]">Choose a nation</h2>
          <p className="mt-4 mb-9 max-w-[42rem] text-[1.15rem] leading-relaxed">Each page tells you what’s going on there, what to pray for, and how to become a missionary there.</p>
          <NationsWall />
          <p className="mt-8 max-w-[44rem]">
            This list follows United Nations membership, so some places are missing.{" "}
            <a className="underline" rel="noopener" href="https://operationworld.org/prayer-resources/countries-alphabetically/">Operation World’s list</a>{" "}
            includes many of them. Please pray for them too.
          </p>
        </div>
      </section>
      <DispatchBand source="pray" />
    </>
  );
}
