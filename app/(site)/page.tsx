import Link from "next/link";
import { NationsWall } from "@/components/nations-wall";
import { DispatchBand, Signup } from "@/components/signup";
import { ArticleMeta, DemoLabel, DispatchRow, Labels, Photograph, placeOf } from "@/components/story";
import { TodayHeading } from "@/components/today";
import { type ArticleCard, currentPrayerFocus, latestArticles, listReports, type PrayerFocus, type ReportCard } from "@/lib/content";
import { formatDate, reportFormats } from "@/lib/labels";
import { renderMarkdown } from "@/lib/markdown";
import { signupOpen } from "@/lib/newsletter";
import { utcToday } from "@/lib/prayer";

export const revalidate = 60;
export const metadata = { alternates: { canonical: "/" } };

const introduction =
  "Great Commission Network follows Christian missions worldwide: the news, the people doing the work, and the ways you can take part.";

export default async function Home() {
  const [articles, { items: reports }, prayer] = await Promise.all([latestArticles(12), listReports(), currentPrayerFocus()]);
  const lead = articles.find((article) => article.featured) ?? articles[0];
  const rest = articles.filter((article) => article !== lead);

  return (
    <>
      {lead ? <LeadStory lead={lead} beside={rest.slice(0, 4)} /> : <Opening />}
      {rest.length > 4 && <LatestNews articles={rest.slice(4)} />}
      {lead && <DispatchBand source="home" />}
      {reports.length > 0 && <FromTheField reports={reports} />}
      {prayer && <Prayer focus={prayer} />}
      <Nations />
      <TakePart />
    </>
  );
}

/** Before there is a story to lead with, the page leads with what GCN is. */
function Opening() {
  return (
    <section className="page pt-10 md:pt-14">
      <h1 className="text-[length:var(--text-banner)] leading-[0.88] tracking-[-0.022em]">The World of Missions. <span className="inline-block">One Place.</span></h1>
      <div className="mt-10 grid gap-x-12 gap-y-10 border-t border-ink pt-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="max-w-[34rem] text-[1.35rem] leading-relaxed">{introduction}</p>
          <p className="mt-5"><Link href="/about" className="link">Read about who we are</Link></p>
        </div>
        <div className="md:col-span-6">
          {signupOpen() ? (
            <>
              <h2 className="mb-4 text-[length:var(--text-section)] text-forest">The Mission Dispatch</h2>
              <Signup source="home" id="email-home" />
            </>
          ) : (
            <ul className="space-y-2 font-serif text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight">
              <li><Link href="/pray" className="link">Pray for a nation today</Link></li>
              <li><Link href="/bible-in-any-language" className="link">Find the Bible in someone’s language</Link></li>
              <li><Link href="/become-a-missionary/path" className="link">Think about going, one step at a time</Link></li>
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function LeadStory({ lead, beside }: { lead: ArticleCard; beside: ArticleCard[] }) {
  return (
    <section className="page grid gap-x-12 gap-y-10 pt-8 lg:grid-cols-12">
      <article className="lg:col-span-9 lg:border-r lg:border-rule lg:pr-12">
        <p className="mb-7 max-w-[44rem] text-soft">
          <strong className="font-semibold text-ink">The World of Missions. One Place.</strong> {introduction}{" "}
          <Link href="/about" className="link">About GCN</Link>
        </p>
        {lead.image && <Photograph image={lead.image} priority sizes="(min-width: 64rem) 58rem, 100vw" className="mb-7" />}
        <h1 className={`${lead.image ? "text-[length:var(--text-lead)]" : "text-[clamp(2.9rem,7.6vw,7.1rem)] leading-[0.92] tracking-[-0.018em]"}`}>
          <Link href={`/news/${lead.slug}`} className="headline-link">{lead.title}</Link>
        </h1>
        <div className="mt-6 grid gap-x-10 gap-y-4 md:grid-cols-[2fr_1fr]">
          <p className="max-w-[40rem] text-[1.25rem] leading-relaxed">{lead.dek}</p>
          <div className="space-y-2">
            <Labels type={lead.type} demo={lead.is_demo} />
            <ArticleMeta article={lead} />
          </div>
        </div>
      </article>
      {beside.length > 0 && (
        <div className="lg:col-span-3">
          <h2 className="sr-only">More news</h2>
          <ul>
            {beside.map((article) => (
              <li key={article.id} className="border-t border-rule py-5 first:border-t-0 first:pt-0">
                <h3 className="text-[1.62rem]"><Link href={`/news/${article.slug}`} className="headline-link">{article.title}</Link></h3>
                <div className="mt-2.5"><Labels type={article.type} demo={article.is_demo} /></div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** Text-only headlines in newspaper columns. */
function LatestNews({ articles }: { articles: ArticleCard[] }) {
  return (
    <section aria-labelledby="latest" className="page mt-20">
      <div className="front flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 id="latest" className="text-[length:var(--text-section)]">Latest news</h2>
        <Link href="/news" className="link">All news</Link>
      </div>
      <ul className="mt-5 gap-x-12 sm:columns-2 lg:columns-3">
        {articles.map((article) => (
          <li key={article.id} className="break-inside-avoid border-t border-rule py-4">
            <h3 className="text-[1.45rem]"><Link href={`/news/${article.slug}`} className="headline-link">{article.title}</Link></h3>
            <div className="mt-2"><Labels type={article.type} demo={article.is_demo} /></div>
            <p className="mt-1 text-[0.93rem] text-soft">{article.category.name}, {formatDate(article.publish_at)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One featured report opens on its place name; the rest run beneath as a list. */
function FromTheField({ reports }: { reports: ReportCard[] }) {
  const featured = reports.find((report) => report.featured) ?? reports[0];
  const recent = reports.filter((report) => report !== featured).slice(0, 4);
  return (
    <section aria-labelledby="field" className="page mt-20">
      <div className="front flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 id="field" className="text-[length:var(--text-section)]">From the field</h2>
        <Link href="/field-reports" className="link">All field reports</Link>
      </div>
      <article className="mt-6 pb-10">
        <p className="font-serif text-[length:var(--text-banner)] font-medium leading-[0.88] tracking-[-0.022em] text-forest">{placeOf(featured)}</p>
        <div className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-12">
          <div className={featured.image ? "md:col-span-5" : "md:col-span-8"}>
            <h3 className="text-[length:var(--text-title)]"><Link href={`/field-reports/${featured.slug}`} className="headline-link">{featured.title}</Link></h3>
            {!featured.image && <ReportNote report={featured} />}
          </div>
          {featured.image ? (
            <div className="md:col-span-7">
              <Photograph image={featured.image} sizes="(min-width: 84rem) 45rem, 100vw" />
              <ReportNote report={featured} />
            </div>
          ) : (
            <p className="text-[1.15rem] leading-relaxed md:col-span-4">{featured.dek}</p>
          )}
        </div>
      </article>
      {recent.length > 0 && <ul>{recent.map((report) => <DispatchRow key={report.id} report={report} />)}</ul>}
    </section>
  );
}

function ReportNote({ report }: { report: ReportCard }) {
  return (
    <div className="mt-4 space-y-2">
      <p className="text-[0.93rem] text-soft">{reportFormats[report.format]} from {report.missionary.public_name}, {formatDate(report.publish_at)}</p>
      {report.is_demo && <DemoLabel />}
    </div>
  );
}

function Prayer({ focus }: { focus: PrayerFocus }) {
  return (
    <section aria-labelledby="prayer" className="mt-20 bg-ivory py-14 md:py-20">
      <div className="page">
        <div className="mx-auto max-w-[46rem]">
          <h2 id="prayer" className="font-sans text-base font-semibold leading-normal tracking-normal text-forest">
            Prayer focus, {formatDate(focus.starts_on)} to {formatDate(focus.ends_on)}
          </h2>
          <p className="mt-3 font-serif text-[length:var(--text-title)] font-medium leading-[1.02]">{focus.title}</p>
          <div className="prose mt-5" dangerouslySetInnerHTML={{ __html: renderMarkdown(focus.body) }} />
          {focus.source_url && <p className="mt-5">Source: <a className="link" href={focus.source_url} rel="noopener">{focus.source_name || focus.source_url}</a></p>}
          {focus.is_demo && <p className="mt-4"><DemoLabel /></p>}
        </div>
      </div>
    </section>
  );
}

function Nations() {
  return (
    <section aria-labelledby="nations" className="mt-20 bg-forest py-14 text-paper md:py-20">
      <div className="page">
        <TodayHeading serverDay={utcToday()} />
        <p className="mt-4 mb-9 max-w-[42rem] text-[1.15rem] leading-relaxed">
          Choose any name to see what’s going on there, what to pray for, and how to become a missionary there. Or{" "}
          <Link href="/pray" className="underline">add the prayer calendar to your phone</Link>.
        </p>
        <NationsWall />
      </div>
    </section>
  );
}

const ways = [
  { href: "/bible-in-any-language", title: "The Bible in any language", text: "Find Scripture to read, hear or watch in a neighbor’s own language, and share it well." },
  { href: "/become-a-missionary/path", title: "From maybe to sent", text: "Thinking about going? Say where you are now, and take the next step." },
  { href: "/care-team", title: "Build a care team", text: "Help one missionary stay well. A kit for a handful of friends from any church." },
  { href: "/for-churches", title: "For churches", text: "Pray together, stand by the missionaries you support, and keep them safe online." },
  { href: "/explore", title: "Mission organizations", text: "Established research, prayer and Bible translation organizations to learn from." },
  { href: "/give", title: "Supporting missions", text: "How to check an organization before you give, and where your gift should go." },
  { href: "/good-news", title: "The good news", text: "The message behind all of it, in the words of the Bible." },
];

function TakePart() {
  return (
    <section aria-labelledby="take-part" className="page mt-20">
      <h2 id="take-part" className="front text-[length:var(--text-section)]">Take part</h2>
      <ul className="mt-5 border-b border-rule">
        {ways.map((way) => (
          <li key={way.title} className="grid gap-x-12 gap-y-1 border-t border-rule py-5 md:grid-cols-12">
            <h3 className="text-[clamp(1.8rem,3vw,2.7rem)] md:col-span-6"><Link href={way.href} className="headline-link text-forest">{way.title}</Link></h3>
            <p className="self-center md:col-span-6">{way.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
