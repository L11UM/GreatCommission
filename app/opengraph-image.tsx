import { ogImage, ogSize } from "@/lib/og";

export const alt = "Great Commission Network. The World of Missions. One Place.";
export const size = ogSize;
export const contentType = "image/png";
export default function Image() {
  return ogImage({ headline: "The World of Missions. One Place." });
}
