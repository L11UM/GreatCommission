import { getReport } from "@/lib/content";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "The report’s headline and region";
export const size = ogSize;
export const contentType = "image/png";
export const revalidate = 60;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const report = await getReport((await params).slug);
  if (!report || report.is_demo) return ogImage({ headline: "The World of Missions. One Place." });
  return ogImage({ headline: report.title, label: "Firsthand Account", place: report.region || "Location withheld" });
}
