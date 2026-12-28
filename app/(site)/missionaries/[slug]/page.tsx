import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MissionaryHeader } from "@/components/article-view";
import { DispatchRow, Photograph } from "@/components/story";
import { getMissionary } from "@/lib/content";

export const revalidate = 60;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const person = await getMissionary((await params).slug);
  if (!person) return {};
  if (person.is_demo) return { title: "Demonstration content", robots: { index: false, follow: false } };
  return { title: person.public_name, description: person.summary || undefined, alternates: { canonical: `/missionaries/${person.slug}` } };
}

export default async function MissionaryPage({ params }: Props) {
  const person = await getMissionary((await params).slug);
  if (!person) notFound();
  return (
    <div className="page pt-10 md:pt-14">
      <div className="grid gap-x-12 gap-y-8 md:grid-cols-12">
        <div className={person.photo ? "md:col-span-8" : "md:col-span-12"}><MissionaryHeader person={person} /></div>
        {person.photo && <Photograph image={person.photo} priority sizes="(min-width: 48rem) 33vw, 100vw" className="md:col-span-4" />}
      </div>
      {person.reports.length > 0 && (
        <section aria-labelledby="reports" className="mt-16">
          <h2 id="reports" className="front text-[length:var(--text-section)]">Field reports</h2>
          <ul className="mt-4">{person.reports.map((report) => <DispatchRow key={report.id} report={report} />)}</ul>
        </section>
      )}
    </div>
  );
}
