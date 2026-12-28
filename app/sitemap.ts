import type { MetadataRoute } from "next";
import { listCategories, sitemapEntries } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export const revalidate = 300;

const pages = ["", "/news", "/field-reports", "/explore", "/become-a-missionary", "/resources", "/give", "/store", "/newsletter", "/about", "/contact", "/editorial-standards", "/privacy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ articles, reports, missionaries }, categories] = await Promise.all([sitemapEntries(), listCategories("news")]);
  const dated = (base: string, list: { slug: string; updated_at: string }[]) =>
    list.map((item) => ({ url: `${siteUrl}${base}/${item.slug}`, lastModified: item.updated_at }));
  return [
    ...pages.map((path) => ({ url: `${siteUrl}${path}` })),
    ...categories.map((item) => ({ url: `${siteUrl}/news/category/${item.slug}` })),
    ...dated("/news", articles),
    ...dated("/field-reports", reports),
    ...dated("/missionaries", missionaries),
  ];
}
