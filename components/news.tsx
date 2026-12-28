import Link from "next/link";
import type { ArticleCard, Category } from "@/lib/content";
import { ArticleMeta, Labels } from "./story";

export function TopicNav({ categories, current }: { categories: Category[]; current?: string }) {
  if (categories.length === 0) return null;
  return (
    <nav aria-label="News topics" className="border-y border-ink py-2.5">
      <ul className="flex flex-wrap gap-x-7 gap-y-1">
        {[{ slug: "", name: "All news" }, ...categories].map((category) => (
          <li key={category.slug}>
            <Link
              href={category.slug ? `/news/category/${category.slug}` : "/news"}
              aria-current={(current ?? "") === category.slug ? "page" : undefined}
              className="inline-block py-1 no-underline hover:underline aria-[current=page]:font-semibold aria-[current=page]:text-forest"
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function NewsSearch({ categories, q = "", category = "" }: { categories: Category[]; q?: string; category?: string }) {
  return (
    <form action="/news/search" role="search" className="mt-6 flex flex-wrap items-end gap-3">
      <div className="min-w-0 flex-[2_1_16rem]">
        <label htmlFor="news-q" className="mb-1 block font-medium">Search the news</label>
        <input id="news-q" name="q" type="search" defaultValue={q} className="field" />
      </div>
      <div className="min-w-0 flex-[1_1_13rem]">
        <label htmlFor="news-category" className="mb-1 block font-medium">Topic</label>
        <select id="news-category" name="category" defaultValue={category} className="field">
          <option value="">All topics</option>
          {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>
      </div>
      <button className="button">Search</button>
    </form>
  );
}

export function StoryList({ articles }: { articles: ArticleCard[] }) {
  return (
    <ul className="border-b border-rule">
      {articles.map((article) => (
        <li key={article.id} className="grid gap-x-12 gap-y-3 border-t border-rule py-6 md:grid-cols-12">
          <div className="space-y-1.5 md:order-2 md:col-span-4">
            <Labels type={article.type} demo={article.is_demo} />
            <p className="text-[0.93rem]"><Link className="link" href={`/news/category/${article.category.slug}`}>{article.category.name}</Link></p>
            <ArticleMeta article={article} />
          </div>
          <div className="md:col-span-8">
            <h2 className="text-[clamp(1.7rem,2.6vw,2.3rem)]"><Link href={`/news/${article.slug}`} className="headline-link">{article.title}</Link></h2>
            {article.dek && <p className="mt-2 max-w-[42rem]">{article.dek}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
