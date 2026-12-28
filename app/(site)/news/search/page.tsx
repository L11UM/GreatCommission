import type { Metadata } from "next";
import Link from "next/link";
import { NewsSearch, StoryList } from "@/components/news";
import { EmptyState, PageTitle } from "@/components/story";
import { listCategories, searchArticles } from "@/lib/content";

export const metadata: Metadata = { title: "Search the news", robots: { index: false, follow: true }, alternates: { canonical: "/news/search" } };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Search({ searchParams }: Props) {
  const params = await searchParams;
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string).trim().slice(0, 120) : "");
  const q = one("q");
  const category = one("category");
  const page = Math.min(Math.max(Number.parseInt(one("page"), 10) || 1, 1), 500);
  const [categories, { items, more }] = await Promise.all([listCategories("news"), searchArticles({ q, category, page })]);
  const link = (target: number) => `/news/search?${new URLSearchParams({ ...(q && { q }), ...(category && { category }), page: String(target) })}`;

  return (
    <>
      <PageTitle title={q ? `Stories matching “${q}”` : "All stories"} />
      <div className="page">
        <NewsSearch categories={categories} q={q} category={category} />
        <div className="mt-10">
          {items.length === 0 ? (
            <EmptyState title="No stories found."><p>Try fewer words or a different topic, or <Link className="link" href="/news">see all news</Link>.</p></EmptyState>
          ) : (
            <StoryList articles={items} />
          )}
        </div>
        {(page > 1 || more) && (
          <nav aria-label="Pages" className="mt-8 flex justify-between">
            {page > 1 ? <Link className="link" href={link(page - 1)}>Newer stories</Link> : <span />}
            {more && <Link className="link" href={link(page + 1)}>Older stories</Link>}
          </nav>
        )}
      </div>
    </>
  );
}
