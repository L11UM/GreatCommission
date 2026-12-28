import type { Metadata } from "next";
import Link from "next/link";
import { DispatchBand } from "@/components/signup";
import { DispatchRow, EmptyState, PageTitle } from "@/components/story";
import { listReports } from "@/lib/content";

type Props = { searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = Number.parseInt((await searchParams).page ?? "", 10) || 1;
  return {
    title: page > 1 ? `Field Reports, page ${page}` : "Field Reports",
    description: "Firsthand accounts from the mission field, published with consent and with locations protected.",
    alternates: { canonical: page > 1 ? `/field-reports?page=${page}` : "/field-reports" },
  };
}

export default async function FieldReports({ searchParams }: Props) {
  const page = Math.min(Math.max(Number.parseInt((await searchParams).page ?? "", 10) || 1, 1), 500);
  const { items, more } = await listReports(page);
  return (
    <>
      <PageTitle title="Field Reports">
        <p>Firsthand accounts from people serving in missions. We publish them only with consent, and name places only as closely as is safe.</p>
      </PageTitle>
      <div className="page">
        {items.length === 0 ? (
          <EmptyState title="No field reports have been published yet.">
            <p>Testimonies, ministry updates, interviews, prayer requests and photo essays will appear here once their authors have agreed to what is shared.</p>
            <p>Serving somewhere and want to tell us about it? <Link className="link" href="/contact">Get in touch</Link>, but leave out names and places that need protecting. We’ll arrange a safe way to talk.</p>
          </EmptyState>
        ) : (
          <ul className="border-b border-rule">{items.map((report) => <DispatchRow key={report.id} report={report} />)}</ul>
        )}
        {(page > 1 || more) && (
          <nav aria-label="Pages" className="mt-8 flex justify-between">
            {page > 1 ? <Link className="link" href={`/field-reports?page=${page - 1}`}>Newer reports</Link> : <span />}
            {more && <Link className="link" href={`/field-reports?page=${page + 1}`}>Older reports</Link>}
          </nav>
        )}
      </div>
      <DispatchBand source="field-reports" />
    </>
  );
}
