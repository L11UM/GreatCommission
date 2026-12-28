import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/article-view";
import { JsonLd } from "@/components/json-ld";
import { Share } from "@/components/share";
import { DispatchBand } from "@/components/signup";
import { getReport } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export const revalidate = 60;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const report = await getReport((await params).slug);
  if (!report) return {};
  if (report.is_demo) return { title: "Demonstration content", robots: { index: false, follow: false } };
  const url = `/field-reports/${report.slug}`;
  return {
    title: report.title,
    description: report.dek || undefined,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: report.title, description: report.dek || undefined, siteName: "Great Commission Network", publishedTime: report.publish_at, modifiedTime: report.updated_at },
  };
}

export default async function ReportPage({ params }: Props) {
  const report = await getReport((await params).slug);
  if (!report) notFound();
  const url = `${siteUrl}/field-reports/${report.slug}`;
  return (
    <>
      {!report.is_demo && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: report.title,
            description: report.dek || undefined,
            genre: "Firsthand Account",
            datePublished: report.publish_at,
            dateModified: report.updated_at,
            mainEntityOfPage: url,
            image: report.image ? `${siteUrl}/media/${report.image.id}` : `${url}/opengraph-image`,
            author: { "@type": "Person", name: report.missionary.public_name },
            publisher: { "@type": "Organization", name: "Great Commission Network", url: siteUrl },
          }}
        />
      )}
      <ReportView report={report} aside={<Share url={url} title={report.title} />} />
      <DispatchBand source="field-report" />
    </>
  );
}
