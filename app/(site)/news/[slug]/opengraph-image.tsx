import { getArticle } from "@/lib/content";
import { articleTypes } from "@/lib/labels";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "The article’s headline and type";
export const size = ogSize;
export const contentType = "image/png";
export const revalidate = 60;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const article = await getArticle((await params).slug);
  // Demo content never appears in shared previews.
  if (!article || article.is_demo) return ogImage({ headline: "The World of Missions. One Place." });
  return ogImage({ headline: article.title, label: articleTypes[article.type].label });
}
