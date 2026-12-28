import type { Metadata } from "next";
import Link from "next/link";
import { NewsSearch, StoryList, TopicNav } from "@/components/news";
import { DispatchBand } from "@/components/signup";
import { ArticleMeta, EmptyState, Labels, PageTitle } from "@/components/story";
import { latestArticles, listCategories, pageSize } from "@/lib/content";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "News",
  description: "Missions news from around the world, labeled by type and linked to its original sources.",
  alternates: { canonical: "/news" },
};

export default async function News() {
  const [articles, categories] = await Promise.all([latestArticles(pageSize + 1), listCategories("news")]);
  const featured = articles.filter((article) => article.featured).slice(0, 2);
  const rest = articles.filter((article) => !featured.includes(article)).slice(0, pageSize);

  return (
    <>
      <PageTitle title="News">
        <p>What is happening in missions, with every story labeled by type and linked to its source.</p>
      </PageTitle>
      <div className="page">
        <TopicNav categories={categories} />
        {articles.length > 0 && <NewsSearch categories={categories} />}
        {featured.length > 0 && (
          <section aria-label="Featured stories" className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-12">
            {featured.map((article, index) => (
              <article key={article.id} className={featured.length === 1 ? "md:col-span-12" : index === 0 ? "md:col-span-7" : "md:col-span-5 md:border-l md:border-rule md:pl-12"}>
                <h2 className={index === 0 ? "text-[length:var(--text-lead)]" : "text-[clamp(2rem,3vw,2.8rem)]"}>
                  <Link href={`/news/${article.slug}`} className="headline-link">{article.title}</Link>
                </h2>
                <p className="mt-4 max-w-[38rem] text-[1.15rem]">{article.dek}</p>
                <div className="mt-4 space-y-1.5"><Labels type={article.type} demo={article.is_demo} /><ArticleMeta article={article} /></div>
              </article>
            ))}
          </section>
        )}
        <div className="mt-12">
          {articles.length === 0 ? (
            <EmptyState title="The first stories are being reported and checked.">
              <p>Nothing appears here until an editor has reviewed it and its source is linked. Our <Link className="link" href="/editorial-standards">Editorial Standards</Link> explain how that works.</p>
              <p>Have a story we should look at? <Link className="link" href="/contact">Send a news tip</Link>.</p>
            </EmptyState>
          ) : (
            <StoryList articles={rest} />
          )}
        </div>
        {articles.length > pageSize && <p className="mt-8"><Link className="link" href="/news/search?page=2">Older stories</Link></p>}
      </div>
      <DispatchBand source="news" />
    </>
  );
}
