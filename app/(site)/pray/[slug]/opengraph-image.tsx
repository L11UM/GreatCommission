import { findNation } from "@/lib/nations";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Pray for this nation, from Great Commission Network";
export const size = ogSize;
export const contentType = "image/png";
export const revalidate = 86400;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const nation = findNation((await params).slug);
  return nation ? ogImage({ headline: nation.name, place: "Pray for" + (nation.inText === nation.name ? "" : " the") }) : ogImage({ headline: "Pray for the nations" });
}
