import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/article-view";
import { JsonLd } from "@/components/json-ld";
import { Share } from "@/components/share";
import { DispatchBand } from "@/components/signup";
import { ArticleMeta, Labels } from "@/components/story";
import { getArticle, relatedArticles } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { articleTypes } from "@/lib/labels";

export const revalidate = 60;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (!article) return {};
  if (article.is_demo) return { title: "Demonstration content", robots: { index: false, follow: false } };
  const url = `/news/${article.slug}`;
  return {
    title: article.title,
    description: article.dek || undefined,
    authors: [{ name: article.author.name }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.dek || undefined,
      siteName: "Great Commission Network",
      publishedTime: article.publish_at,
      modifiedTime: article.updated_at,
      authors: [article.author.name],
      section: article.category.name,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const related = await relatedArticles(article);
  const url = `${siteUrl}/news/${article.slug}`;

  return (
    <>
      {!article.is_demo && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": article.type === "opinion" ? "OpinionNewsArticle" : "NewsArticle",
            headline: article.title,
            description: article.dek || undefined,
            genre: articleTypes[article.type].label,
            articleSection: article.category.name,
            datePublished: article.publish_at,
            dateModified: article.updated_at,
            mainEntityOfPage: url,
            image: article.image ? `${siteUrl}/media/${article.image.id}` : `${url}/opengraph-image`,
            author: { "@type": article.author.name === "Great Commission Network" ? "Organization" : "Person", name: article.author.name },
            publisher: { "@type": "Organization", name: "Great Commission Network", url: siteUrl },
            isBasedOn: article.source_url || undefined,
          }}
        />
      )}
      <ArticleView article={article} aside={<Share url={url} title={article.title} />} />
      {related.length > 0 && (
        <section aria-labelledby="related" className="page mt-20">
          <h2 id="related" className="front text-[length:var(--text-section)]">More on {article.category.name}</h2>
          <ul className="mt-4 grid gap-x-12 md:grid-cols-3">
            {related.map((item) => (
              <li key={item.id} className="space-y-2 border-t border-rule py-5">
                <h3 className="text-[1.6rem]"><Link className="headline-link" href={`/news/${item.slug}`}>{item.title}</Link></h3>
                <Labels type={item.type} demo={item.is_demo} />
                <ArticleMeta article={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <DispatchBand source="article" />
    </>
  );
}
