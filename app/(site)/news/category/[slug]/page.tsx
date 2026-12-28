import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StoryList, TopicNav } from "@/components/news";
import { EmptyState, PageTitle } from "@/components/story";
import { latestArticles, listCategories, pageSize } from "@/lib/content";

export const revalidate = 60;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = (await listCategories("news")).find((item) => item.slug === slug);
  if (!category) return {};
  return {
    title: `${category.name} news`,
    description: `Missions news about ${category.name}, labeled by type and linked to its original sources.`,
    alternates: { canonical: `/news/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const categories = await listCategories("news");
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();
  const articles = await latestArticles(pageSize + 1, slug);

  return (
    <>
      <PageTitle title={category.name} />
      <div className="page">
        <TopicNav categories={categories} current={slug} />
        <div className="mt-10">
          {articles.length === 0 ? (
            <EmptyState title="No stories on this topic yet."><p><Link className="link" href="/news">See all news</Link></p></EmptyState>
          ) : (
            <StoryList articles={articles.slice(0, pageSize)} />
          )}
        </div>
        {articles.length > pageSize && <p className="mt-8"><Link className="link" href={`/news/search?category=${slug}&page=2`}>Older stories</Link></p>}
      </div>
    </>
  );
}
