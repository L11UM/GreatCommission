import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  // Only the production deployment should be indexed, not previews.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/newsletter/confirm", "/newsletter/unsubscribe"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
