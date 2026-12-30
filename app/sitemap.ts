import type { MetadataRoute } from "next";
import { listCategories, sitemapEntries } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { nations } from "@/lib/nations";

export const revalidate = 300;

const pages = ["", "/news", "/field-reports", "/pray", "/explore", "/become-a-missionary", "/become-a-missionary/path", "/care-team", "/resources", "/give", "/store", "/newsletter", "/bible-in-any-language", "/for-churches", "/good-news", "/about", "/contact", "/editorial-standards", "/privacy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ articles, reports, missionaries }, categories] = await Promise.all([sitemapEntries(), listCategories("news")]);
  const dated = (base: string, list: { slug: string; updated_at: string }[]) =>
    list.map((item) => ({ url: `${siteUrl}${base}/${item.slug}`, lastModified: item.updated_at }));
  return [
    ...pages.map((path) => ({ url: `${siteUrl}${path}` })),
    ...categories.map((item) => ({ url: `${siteUrl}/news/category/${item.slug}` })),
    ...nations.map((nation) => ({ url: `${siteUrl}/pray/${nation.slug}` })),
    ...dated("/news", articles),
    ...dated("/field-reports", reports),
    ...dated("/missionaries", missionaries),
  ];
}
