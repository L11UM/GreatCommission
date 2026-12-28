import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const caslon = localFont({
  src: [
    { path: "./fonts/libre-caslon-condensed-latin-wght-normal.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/libre-caslon-condensed-latin-wght-italic.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--font-caslon",
  adjustFontFallback: "Times New Roman",
  preload: false,
});
const franklin = localFont({
  src: [
    { path: "./fonts/libre-franklin-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/libre-franklin-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-franklin",
  preload: false,
});
// Extended Latin letters, fetched only when a name needs them.
const caslonExt = localFont({
  src: [
    { path: "./fonts/libre-caslon-condensed-latin-ext-wght-normal.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/libre-caslon-condensed-latin-ext-wght-italic.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--font-caslon-ext",
  adjustFontFallback: false,
  preload: false,
});
const franklinExt = localFont({
  src: [
    { path: "./fonts/libre-franklin-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/libre-franklin-latin-ext-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-franklin-ext",
  adjustFontFallback: false,
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Great Commission Network: news and resources from Christian missions", template: "%s | Great Commission Network" },
  description: "Missions news, field reports and resources connecting Christians with the people and organizations advancing the Gospel around the world.",
  openGraph: { siteName: "Great Commission Network", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#fbf7ea" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${caslon.variable} ${franklin.variable} ${caslonExt.variable} ${franklinExt.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
