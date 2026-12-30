import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StoryList } from "@/components/news";
import { PrintButton } from "@/components/print-button";
import { Share } from "@/components/share";
import { OutsideLinks } from "@/components/story";
import { searchArticles } from "@/lib/content";
import { countries, factbook, people, religiousFreedom } from "@/lib/countries";
import { siteUrl } from "@/lib/env";
import { needsCare, sendersFor } from "@/lib/going";
import { formatDate } from "@/lib/labels";
import { findNation } from "@/lib/nations";
import { longDate, nextDayFor, themes, utcToday } from "@/lib/prayer";
import { prayerPoints } from "@/lib/prayer-points";
import { adviceSlug, travelAdvice } from "@/lib/travel-advice";

export const revalidate = 3600;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const nation = findNation((await params).slug);
  if (!nation) return {};
  return {
    title: `Pray for ${nation.inText}`,
    description: `What’s going on in ${nation.inText}, specific things to pray for, and how to become a missionary there. Every fact has its source.`,
    alternates: { canonical: `/pray/${nation.slug}` },
  };
}

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return <a className="link" href={href} rel="noopener">{children}</a>;
}

export default async function NationPage({ params }: Props) {
  const nation = findNation((await params).slug);
  if (!nation) notFound();
  const country = countries[nation.slug];
  const [advice, { items: stories }] = await Promise.all([travelAdvice(nation.slug), searchArticles({ q: `"${nation.name}"`, page: 1 })]);
  const place = nation.inText;
  const points = prayerPoints(nation, country, advice);
  const freedom = religiousFreedom(nation.slug);
  const care = needsCare(nation, advice);
  const ukSlug = adviceSlug(nation.slug);
  const ukPage = ukSlug ? `https://www.gov.uk/foreign-travel-advice/${ukSlug}` : null;

  const glance = [
    { label: "People", value: people(country.population.value) },
    { label: "Capital", value: country.capital },
    { label: "Median age", value: `${Math.round(country.medianAge.value)}` },
    { label: "Region", value: country.region },
  ];

  return (
    <>
      <div className="page pt-10 md:pt-14">
        <h1>
          <span className="block font-sans text-[1.2rem] font-normal leading-normal tracking-normal text-soft">Pray for{nation.inText === nation.name ? "" : " the"}</span>{" "}
          <span className="block text-[length:var(--text-banner)] leading-[0.88] tracking-[-0.022em] text-forest">{nation.name}</span>
        </h1>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t-4 border-ink pt-4">
          <nav aria-label="On this page" className="print:hidden">
            <ul className="flex flex-wrap gap-x-7 gap-y-1">
              <li><a className="link" href="#now">What’s going on</a></li>
              <li><a className="link" href="#pray">What to pray for</a></li>
              <li><a className="link" href="#go">Become a missionary there</a></li>
            </ul>
          </nav>
          <PrintButton />
        </div>
      </div>

      <section aria-labelledby="now" className="page mt-12">
        <h2 id="now" className="text-[length:var(--text-title)]">What’s going on in {place}</h2>
        <div className="mt-7 grid gap-x-14 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {advice ? (
              <>
                {advice.warnings.length > 0 ? (
                  <div className="space-y-3 border-l-4 border-ochre pl-5 text-[1.15rem] leading-relaxed">
                    {advice.warnings.map((text) => <p key={text}>{text}</p>)}
                  </div>
                ) : (
                  <p className="text-[1.15rem] leading-relaxed">The UK Foreign Office doesn’t currently warn against travel to {place}.</p>
                )}
                {advice.situation.length > 0 && (
                  <dl className="mt-7 border-b border-rule">
                    {advice.situation.map((note) => (
                      <div key={note.heading + note.text.slice(0, 20)} className="break-inside-avoid border-t border-rule py-5 md:grid md:grid-cols-8 md:gap-x-8">
                        <dt className="font-serif text-[1.5rem] font-medium leading-tight md:col-span-3">{note.heading}</dt>
                        <dd className="mt-1.5 md:col-span-5 md:mt-0">{note.text}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {advice.changes.length > 0 && (
                  <>
                    <h3 className="mt-9 text-[1.65rem]">Recent changes</h3>
                    <ul className="mt-3 space-y-2.5">
                      {advice.changes.map((change) => (
                        <li key={change.date} className="md:grid md:grid-cols-8 md:gap-x-8">
                          <time dateTime={change.date} className="block text-soft md:col-span-3">{formatDate(change.date)}</time>
                          <span className="md:col-span-5">{change.text}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p className="mt-6 text-[0.95rem] text-soft">
                  Shortened from <Out href={advice.url}>UK government travel advice</Out>
                  {advice.updated && <>, last changed {formatDate(advice.updated)}</>}, and checked every hour. It’s written for travelers, so it
                  says more about danger than about daily life. Contains public sector information licensed under the{" "}
                  <Out href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</Out>.
                </p>
              </>
            ) : ukPage ? (
              <p className="text-[1.15rem] leading-relaxed">
                The latest update couldn’t be loaded just now. You can read it at <Out href={ukPage}>GOV.UK</Out>.
              </p>
            ) : (
              <p className="text-[1.15rem] leading-relaxed">
                The current updates on these pages come from the UK government’s advice to its travelers, which doesn’t cover the UK itself. For
                news from here, try <Out href="https://www.bbc.com/news/uk">BBC News</Out>.
              </p>
            )}

            {freedom && (
              <div className="mt-8 border-t border-rule pt-5">
                <h3 className="text-[1.65rem]">Religious freedom</h3>
                <p className="mt-2">{freedom.fact} <Out href={freedom.url}>Read about {place} at USCIRF</Out></p>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <dl className="border-b border-rule">
              {glance.map((item) => (
                <div key={item.label} className="border-t border-rule py-3">
                  <dt className="text-[0.95rem] text-soft">{item.label}</dt>
                  <dd className="font-serif text-[1.55rem] leading-tight">{item.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[0.95rem] text-soft">
              Population as of {country.population.year}. From the final edition of <Out href={factbook.url}>{factbook.name}</Out>, which closed in February 2026.
            </p>
            <h3 className="mt-8 text-[1.5rem]">Learn more</h3>
            <ul className="mt-2 space-y-1.5">
              <li><Out href={nation.operationWorld}>{nation.name} at Operation World</Out></li>
              <li><Out href={`https://reliefweb.int/country/${country.code}`}>{nation.name} at ReliefWeb</Out></li>
            </ul>
          </div>
        </div>

        <details className="mt-10 border-y border-rule py-4 print:hidden">
          <summary className="cursor-pointer font-serif text-[1.5rem] font-medium">How {place} got here</summary>
          <div className="prose mt-4 pb-3">
            {country.background.map((text) => <p key={text.slice(0, 60)}>{text}</p>)}
            <p className="text-[0.95rem] text-soft">
              Written by the US Central Intelligence Agency for {factbook.name}, and not updated since it closed in February 2026. Leaders and events may have changed.
            </p>
          </div>
        </details>
      </section>

      <section aria-labelledby="pray" className="page mt-16">
        <h2 id="pray" className="front text-[length:var(--text-title)]">What to pray for in {place}</h2>
        <ul className="mt-6 border-b border-rule">
          {points.map((point) => (
            <li key={point.title} className="grid break-inside-avoid gap-x-14 gap-y-3 border-t border-rule py-7 md:grid-cols-12">
              <div className="md:col-span-5">
                <h3 className="text-[1.75rem]">{point.title}</h3>
                <p className="mt-2 [overflow-wrap:anywhere]">{point.fact}</p>
                <p className="mt-1.5 text-[0.93rem] text-soft">{point.url ? <Out href={point.url}>{point.source}</Out> : point.source}</p>
              </div>
              <p className="max-w-[40rem] text-[1.15rem] leading-relaxed md:col-span-7">{point.prayer}</p>
            </li>
          ))}
        </ul>
        <details className="border-b border-rule py-4 print:hidden">
          <summary className="cursor-pointer font-serif text-[1.5rem] font-medium">Seven more prayers for {place}, each from Scripture</summary>
          <ol className="mt-3">
            {themes.map((theme) => (
              <li key={theme.title} className="grid gap-x-14 gap-y-2 border-t border-rule py-6 md:grid-cols-12">
                <div className="md:col-span-5">
                  <h3 className="text-[1.6rem]">{theme.title}</h3>
                  <p className="mt-2 text-[0.98rem] text-soft">“{theme.verse}” {theme.reference}</p>
                </div>
                <p className="max-w-[40rem] md:col-span-7">{theme.prayer(place)}</p>
              </li>
            ))}
          </ol>
          <p className="text-[0.95rem] text-soft">Verses from the World English Bible.</p>
        </details>
        <p className="mt-4 text-[0.95rem] text-soft">
          {nation.name} is next on the prayer calendar on {longDate(nextDayFor(nation, utcToday()), true)}.{" "}
          <Link className="link print:hidden" href="/pray">Get the calendar</Link>
        </p>
      </section>

      <section aria-labelledby="go" className="page mt-16 print:hidden">
        <h2 id="go" className="front text-[length:var(--text-title)]">How to become a missionary in {place}</h2>
        {care && (
          <div className="mt-6 max-w-[52rem] border-l-4 border-ochre pl-5">
            <h3 className="text-[1.5rem]">Please go carefully here</h3>
            <p className="mt-2">
              Don’t go alone, even for a short visit. Don’t post your plans online, name local Christians, or contact churches there on your own.
              What’s safe for a visitor can still bring trouble to the people who meet them. Let your church and an experienced organization guide you.
            </p>
          </div>
        )}
        <ol className="mt-6 border-b border-rule">
          <Step number={1} title="Tell your church">
            <p>
              Churches send missionaries, so bring your leaders in before you choose an organization. Talk through{" "}
              <Link className="link" href="/become-a-missionary#questions">these five things</Link> with them, and ask them to pray about {place} with you.
            </p>
          </Step>
          <Step number={2} title="Talk to organizations that send people">
            <p>
              Ask each one whether they serve in {place}, what they do there and who they need. Some don’t name every country in public, so ask even if you don’t see it listed.
            </p>
            <div className="mt-5"><OutsideLinks items={sendersFor(nation, country)} /></div>
            <p className="mt-4 text-[0.95rem] text-soft">
              These are places to start, not endorsements. Only they can tell you whether they have openings in {place}. Take{" "}
              <Link className="link" href="/become-a-missionary#ask">twelve questions to ask before you join</Link>.
            </p>
          </Step>
          <Step number={3} title="Start on the language and the people">
            <p>The languages of {place}: {country.languages.replace(/\s*\(\d{4}[^)]*\)\s*$/, "")}.</p>
            <p className="mt-3">
              Ask an organization which one you’d need. Then look for people from {place} who live near you. Their friendship will teach you more than a course, and it’s
              good in itself. You can find <Link className="link" href="/bible-in-any-language">a Bible in their language</Link> to share.
            </p>
          </Step>
          <Step number={4} title="Find out how you could live there">
            <p>
              Visas decide a lot. Ask the embassy of {place} and your organization which ones fit the work you’d do, and tell the truth on every application. Check your own
              government’s travel advice too.
              {ukPage && <> For an idea of the rules, see <Out href={`${ukPage}/entry-requirements`}>entry requirements for British travelers</Out>.</>}
            </p>
          </Step>
          <Step number={5} title="Visit, and listen first">
            <p>
              Go {care ? "only with your organization, and only if they and your church agree it’s wise" : "for a short time with your church or organization"}. Ask Christians who
              already live there what they need, and whether someone like you would help.
            </p>
          </Step>
          <Step number={6} title="Train, raise support and go">
            <p>
              Learn how to live in another culture and share your faith well. Build a group who will pray, give and stay in touch. Your organization will help you set a budget.{" "}
              <Link className="link" href="/become-a-missionary/path">See the whole path</Link>
            </p>
          </Step>
        </ol>
        <div className="mt-8 grid gap-x-14 gap-y-7 md:grid-cols-2">
          <div>
            <h3 className="text-[1.65rem]">If you can’t go</h3>
            <p className="mt-2">
              Pray through this page each week with a friend. Welcome students, workers and refugees from {place} who live near you. Ask your church whether it could support
              someone who is going, or <Link className="link" href="/care-team">build a care team</Link> for someone already there.
            </p>
          </div>
          <div>
            <h3 className="text-[1.65rem]">If you already live there</h3>
            <p className="mt-2">
              You know the language and the people already. Ask your church which neighborhoods, towns or peoples near you have no one to tell them about Jesus, and start with one.
              If you need to know him yourself, begin with <Link className="link" href="/good-news">the good news</Link>.
            </p>
          </div>
        </div>
      </section>

      {stories.length > 0 && (
        <section aria-labelledby="stories" className="page mt-16 print:hidden">
          <h2 id="stories" className="front mb-4 text-[length:var(--text-section)]">GCN stories that mention {place}</h2>
          <StoryList articles={stories.slice(0, 3)} />
        </section>
      )}
      <div className="page mt-14 print:hidden"><Share url={`${siteUrl}/pray/${nation.slug}`} title={`Pray for ${place}`} /></div>
    </>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-x-14 gap-y-2 border-t border-rule py-7 md:grid-cols-12">
      <h3 className="flex gap-4 text-[1.75rem] md:col-span-5"><span aria-hidden="true" className="w-7 shrink-0 text-forest">{number}</span>{title}</h3>
      <div className="max-w-[44rem] pl-11 md:col-span-7 md:pl-0">{children}</div>
    </li>
  );
}
