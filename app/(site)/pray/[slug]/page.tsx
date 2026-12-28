import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StoryList } from "@/components/news";
import { PrintButton } from "@/components/print-button";
import { Share } from "@/components/share";
import { searchArticles } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { findNation } from "@/lib/nations";
import { longDate, nextDayFor, themes, utcToday } from "@/lib/prayer";

export const revalidate = 3600;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const nation = findNation((await params).slug);
  if (!nation) return {};
  return {
    title: `Pray for ${nation.inText}`,
    description: `Seven short prayers for ${nation.inText}, each from Scripture, with a link to learn more about the country.`,
    alternates: { canonical: `/pray/${nation.slug}` },
  };
}

export default async function NationPage({ params }: Props) {
  const nation = findNation((await params).slug);
  if (!nation) notFound();
  const { items: stories } = await searchArticles({ q: `"${nation.name}"`, page: 1 });

  return (
    <>
      <div className="page pt-10 md:pt-14">
        <h1>
          <span className="block font-sans text-[1.2rem] font-normal leading-normal tracking-normal text-soft">Pray for{nation.inText === nation.name ? "" : " the"}</span>{" "}
          <span className="block text-[length:var(--text-banner)] leading-[0.88] tracking-[-0.022em] text-forest">{nation.name}</span>
        </h1>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-4 border-ink pt-4">
          <p>
            Learn first: <a className="link" href={nation.operationWorld} rel="noopener">{nation.name} at Operation World</a>
          </p>
          <PrintButton />
        </div>
      </div>

      <section aria-label="Prayers" className="page mt-6">
        <ol>
          {themes.map((theme) => (
            <li key={theme.title} className="grid break-inside-avoid gap-x-12 gap-y-3 border-t border-rule py-7 md:grid-cols-12">
              <div className="md:col-span-5">
                <h2 className="text-[1.9rem]">{theme.title}</h2>
                <p className="mt-2 text-[0.98rem] text-soft">“{theme.verse}” {theme.reference}</p>
              </div>
              <p className="max-w-[40rem] text-[1.15rem] leading-relaxed md:col-span-7">{theme.prayer(nation.inText)}</p>
            </li>
          ))}
        </ol>
        <p className="border-t border-rule pt-4 text-[0.95rem] text-soft">
          Verses from the World English Bible. {nation.name} is next on the prayer calendar on {longDate(nextDayFor(nation, utcToday()), true)}.{" "}
          <Link className="link print:hidden" href="/pray">Get the calendar</Link>
        </p>
      </section>

      {stories.length > 0 && (
        <section aria-labelledby="stories" className="page mt-16 print:hidden">
          <h2 id="stories" className="front mb-4 text-[length:var(--text-section)]">GCN stories that mention {nation.inText}</h2>
          <StoryList articles={stories.slice(0, 3)} />
        </section>
      )}
      <div className="page mt-14 print:hidden"><Share url={`${siteUrl}/pray/${nation.slug}`} title={`Pray for ${nation.inText}`} /></div>
    </>
  );
}
