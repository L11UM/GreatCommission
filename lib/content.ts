import "server-only";
import { cache } from "react";
import { showDemoContent } from "./env";
import type { ArticleType, ReportFormat } from "./labels";
import { publicClient } from "./supabase";

export type Image = { id: string; alt: string; caption: string; credit: string; width: number; height: number };
export type Category = { id: string; slug: string; name: string };

export type ArticleCard = {
  id: string;
  slug: string;
  title: string;
  dek: string;
  type: ArticleType;
  featured: boolean;
  is_demo: boolean;
  publish_at: string;
  updated_at: string;
  category: Category;
  author: { id: string; name: string; title: string; bio: string };
  image: Image | null;
};
export type Article = ArticleCard & { body: string; source_name: string; source_url: string };

export type Missionary = {
  id: string;
  slug: string;
  public_name: string;
  is_pseudonym: boolean;
  region: string;
  summary: string;
  is_demo: boolean;
  photo: Image | null;
};

export type ReportCard = {
  id: string;
  slug: string;
  title: string;
  dek: string;
  format: ReportFormat;
  region: string;
  featured: boolean;
  is_demo: boolean;
  publish_at: string;
  updated_at: string;
  missionary: Missionary;
  image: Image | null;
};
export type Report = ReportCard & { body: string; photos: Image[] };

export type Resource = {
  id: string;
  title: string;
  creator: string;
  description: string;
  url: string;
  link_checked_on: string | null;
  is_demo: boolean;
  category: Category;
};

export type PrayerFocus = {
  id: string;
  title: string;
  body: string;
  source_name: string;
  source_url: string;
  starts_on: string;
  ends_on: string;
  is_demo: boolean;
};

const IMAGE = "id, alt, caption, credit, width, height";
const MISSIONARY = `id, slug, public_name, is_pseudonym, region, summary, is_demo, photo:media(${IMAGE})`;
const ARTICLE_CARD = `id, slug, title, dek, type, featured, is_demo, publish_at, updated_at,
  category:categories!inner(id, slug, name), author:authors(id, name, title, bio), image:media(${IMAGE})`;
const REPORT_CARD = `id, slug, title, dek, format, region, featured, is_demo, publish_at, updated_at,
  missionary:missionaries!inner(${MISSIONARY}), image:media!field_reports_image_id_fkey(${IMAGE})`;
const RESOURCE = `id, title, creator, description, url, link_checked_on, is_demo, category:categories!inner(id, slug, name)`;

// Errors are thrown rather than shown as "nothing here", so a cached page keeps its last good version.
function unwrap<T>(result: { data: unknown; error: { message: string } | null }): T {
  if (result.error) throw new Error(`Content could not be loaded: ${result.error.message}`);
  return result.data as T;
}

/** Demo rows are left out unless this is a local design session. */
const demoValues = () => (showDemoContent() ? [true, false] : [false]);

export const pageSize = 20;
const range = (page: number) => [(page - 1) * pageSize, page * pageSize] as const;

export async function latestArticles(limit: number, categorySlug?: string): Promise<ArticleCard[]> {
  const db = publicClient();
  if (!db) return [];
  let query = db.from("articles").select(ARTICLE_CARD).in("is_demo", demoValues());
  if (categorySlug) query = query.eq("category.slug", categorySlug);
  return unwrap(await query.order("publish_at", { ascending: false }).limit(limit));
}

export async function searchArticles({ q, category, page }: { q?: string; category?: string; page: number }) {
  const db = publicClient();
  if (!db) return { items: [] as ArticleCard[], more: false };
  let query = db.from("articles").select(ARTICLE_CARD).eq("is_demo", false);
  if (q) query = query.textSearch("search", q, { type: "websearch", config: "english" });
  if (category) query = query.eq("category.slug", category);
  const items = unwrap<ArticleCard[]>(await query.order("publish_at", { ascending: false }).range(...range(page)));
  return { items: items.slice(0, pageSize), more: items.length > pageSize };
}

export const getArticle = cache(async (slug: string): Promise<Article | null> => {
  const db = publicClient();
  if (!db) return null;
  return unwrap(
    await db
      .from("articles")
      .select(`${ARTICLE_CARD}, body, source_name, source_url`)
      .eq("slug", slug)
      .in("is_demo", demoValues())
      .maybeSingle(),
  );
});

export async function relatedArticles(article: Article): Promise<ArticleCard[]> {
  const others = await latestArticles(4, article.category.slug);
  return others.filter((item) => item.id !== article.id).slice(0, 3);
}

export async function listReports(page = 1): Promise<{ items: ReportCard[]; more: boolean }> {
  const db = publicClient();
  if (!db) return { items: [], more: false };
  const items = unwrap<ReportCard[]>(
    await db
      .from("field_reports")
      .select(REPORT_CARD)
      .in("is_demo", demoValues())
      .order("publish_at", { ascending: false })
      .range(...range(page)),
  );
  return { items: items.slice(0, pageSize), more: items.length > pageSize };
}

export const getReport = cache(async (slug: string): Promise<Report | null> => {
  const db = publicClient();
  if (!db) return null;
  const row = unwrap<(Omit<Report, "photos"> & { photos: { position: number; media: Image }[] }) | null>(
    await db
      .from("field_reports")
      .select(`${REPORT_CARD}, body, photos:field_report_images(position, media(${IMAGE}))`)
      .eq("slug", slug)
      .in("is_demo", demoValues())
      .maybeSingle(),
  );
  if (!row) return null;
  const photos = [...row.photos].sort((a, b) => a.position - b.position).map((photo) => photo.media);
  return { ...row, photos };
});

export const getMissionary = cache(async (slug: string): Promise<(Missionary & { reports: ReportCard[] }) | null> => {
  const db = publicClient();
  if (!db) return null;
  const person = unwrap<Missionary | null>(
    await db.from("missionaries").select(MISSIONARY).eq("slug", slug).in("is_demo", demoValues()).maybeSingle(),
  );
  if (!person) return null;
  const reports = unwrap<ReportCard[]>(
    await db
      .from("field_reports")
      .select(REPORT_CARD)
      .eq("missionary_id", person.id)
      .in("is_demo", demoValues())
      .order("publish_at", { ascending: false })
      .limit(50),
  );
  return { ...person, reports };
});

export async function listResources({ q, category, limit = 200 }: { q?: string; category?: string; limit?: number }): Promise<Resource[]> {
  const db = publicClient();
  if (!db) return [];
  let query = db.from("resources").select(RESOURCE).in("is_demo", q ? [false] : demoValues());
  if (q) query = query.textSearch("search", q, { type: "websearch", config: "english" });
  if (category) query = query.eq("category.slug", category);
  return unwrap(await query.order("title").limit(limit));
}

export async function listCategories(kind: "news" | "resource"): Promise<Category[]> {
  const db = publicClient();
  if (!db) return [];
  return unwrap(await db.from("categories").select("id, slug, name").eq("kind", kind).order("sort"));
}

export async function currentPrayerFocus(): Promise<PrayerFocus | null> {
  const db = publicClient();
  if (!db) return null;
  const today = new Date().toISOString().slice(0, 10);
  const rows = unwrap<PrayerFocus[]>(
    await db
      .from("prayer_focuses")
      .select("id, title, body, source_name, source_url, starts_on, ends_on, is_demo")
      .in("is_demo", demoValues())
      .lte("starts_on", today)
      .gte("ends_on", today)
      .order("starts_on", { ascending: false })
      .limit(1),
  );
  return rows[0] ?? null;
}

/** Everything the sitemap lists. Demo content is never included. */
export async function sitemapEntries() {
  const db = publicClient();
  if (!db) return { articles: [], reports: [], missionaries: [] };
  type Entry = { slug: string; updated_at: string };
  const list = async (table: string) =>
    unwrap<Entry[]>(await db.from(table).select("slug, updated_at").eq("is_demo", false).order("updated_at", { ascending: false }).limit(5000));
  const [articles, reports, missionaries] = await Promise.all([list("articles"), list("field_reports"), list("missionaries")]);
  return { articles, reports, missionaries };
}
