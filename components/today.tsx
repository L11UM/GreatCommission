"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { localToday, longDate, nationFor, themeFor } from "@/lib/prayer";

const watchDate = (changed: () => void) => {
  const timer = setInterval(changed, 60_000);
  return () => clearInterval(timer);
};

/** The visitor's own date. The server can only guess, so its guess is used until the page loads. */
export const useToday = (serverDay: number) => useSyncExternalStore(watchDate, localToday, () => serverDay);

/** The heading of the homepage's nations section. */
export function TodayHeading({ serverDay }: { serverDay: number }) {
  const nation = nationFor(useToday(serverDay));
  return (
    <h2 id="nations" className="text-[length:var(--text-title)]">
      Today we pray for <Link href="/pray" className="underline decoration-2 underline-offset-[0.12em]">{nation.inText}</Link>
    </h2>
  );
}

/** Today's nation in full: the name, the verse and the prayer. */
export function TodayPrayer({ serverDay }: { serverDay: number }) {
  const day = useToday(serverDay);
  const nation = nationFor(day);
  const theme = themeFor(day);
  return (
    <article>
      <p className="text-soft">{longDate(day)}</p>
      <h2 className="mt-2 text-[length:var(--text-banner)] leading-[0.88] tracking-[-0.022em] text-forest">{nation.name}</h2>
      <div className="mt-8 grid gap-x-12 gap-y-8 border-t-4 border-ink pt-5 md:grid-cols-12">
        <figure className="md:col-span-5">
          <blockquote className="font-serif text-[1.85rem] leading-[1.15]">“{theme.verse}”</blockquote>
          <figcaption className="mt-3 text-soft">{theme.reference}</figcaption>
        </figure>
        <div className="md:col-span-7">
          <h3 className="text-[length:var(--text-section)]">{theme.title}</h3>
          <p className="mt-3 max-w-[38rem] text-[1.25rem] leading-relaxed">{theme.prayer(nation.inText)}</p>
          <ul className="mt-6 space-y-1.5">
            <li><Link className="link" href={`/pray/${nation.slug}`}>More ways to pray for {nation.inText}</Link></li>
            <li><a className="link" href={nation.operationWorld} rel="noopener">Learn about {nation.inText} at Operation World</a></li>
          </ul>
        </div>
      </div>
    </article>
  );
}

/** The next six days, so a group or family can plan ahead. */
export function ThisWeek({ serverDay }: { serverDay: number }) {
  const today = useToday(serverDay);
  return (
    <ol className="border-b border-rule">
      {Array.from({ length: 6 }, (_, index) => today + index + 1).map((day) => {
        const nation = nationFor(day);
        return (
          <li key={day} className="grid gap-x-12 border-t border-rule py-3.5 md:grid-cols-12">
            <p className="self-center text-soft md:col-span-4">{longDate(day)}</p>
            <p className="font-serif text-[1.65rem] leading-tight md:col-span-4"><Link className="headline-link text-forest" href={`/pray/${nation.slug}`}>{nation.name}</Link></p>
            <p className="self-center md:col-span-4">{themeFor(day).title}</p>
          </li>
        );
      })}
    </ol>
  );
}
