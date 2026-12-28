import type { Metadata } from "next";
import Link from "next/link";
import { DemoLabel, EmptyState, PageTitle } from "@/components/story";
import { listCategories, listResources } from "@/lib/content";
import { formatDate } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Resources",
  description: "Books, courses, research and tools for missions, each with its author and a checked link to the original.",
  alternates: { canonical: "/resources" },
};
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Resources({ searchParams }: Props) {
  const params = await searchParams;
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string).trim().slice(0, 120) : "");
  const q = one("q");
  const category = one("category");
  const [categories, resources] = await Promise.all([listCategories("resource"), listResources({ q, category })]);
  const groups = categories
    .map((item) => ({ ...item, resources: resources.filter((resource) => resource.category.slug === item.slug) }))
    .filter((group) => group.resources.length > 0);

  return (
    <>
      <PageTitle title="Resources">
        <p>Books, courses, research and tools. Each entry names who made it and links to the original.</p>
      </PageTitle>
      <div className="page">
        {categories.length > 0 && (
          <form role="search" className="flex flex-wrap items-end gap-3 border-t border-ink pt-6">
            <div className="min-w-0 flex-[2_1_16rem]">
              <label htmlFor="q" className="mb-1 block font-medium">Search resources</label>
              <input id="q" name="q" type="search" defaultValue={q} className="field" />
            </div>
            <div className="min-w-0 flex-[1_1_13rem]">
              <label htmlFor="category" className="mb-1 block font-medium">Subject</label>
              <select id="category" name="category" defaultValue={category} className="field">
                <option value="">All subjects</option>
                {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </div>
            <button className="button">Search</button>
          </form>
        )}
        {groups.length === 0 && (
          <div className="mt-10">
            {q || category ? (
              <EmptyState title="No resources found."><p>Try fewer words or another subject, or <Link className="link" href="/resources">see everything</Link>.</p></EmptyState>
            ) : (
              <EmptyState title="The library is being put together.">
                <p>Each resource is checked before it is listed. Until then, the <Link className="link" href="/explore">Explore</Link> and <Link className="link" href="/become-a-missionary">Become a Missionary</Link> pages link to organizations we have already checked.</p>
                <p>Know something that belongs here? <Link className="link" href="/contact">Suggest a resource</Link>.</p>
              </EmptyState>
            )}
          </div>
        )}
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={group.slug} className="mt-14 grid gap-x-12 gap-y-4 border-t-4 border-ink pt-3 md:grid-cols-12">
            <h2 id={group.slug} className="text-[length:var(--text-section)] md:col-span-4">{group.name}</h2>
            <ul className="md:col-span-8">
              {group.resources.map((resource) => (
                <li key={resource.id} className="border-t border-rule py-5 first:border-t-0 md:first:pt-1">
                  <h3 className="text-[1.6rem]"><a className="headline-link text-forest" href={resource.url} rel="noopener">{resource.title}</a></h3>
                  <p className="text-soft">{resource.creator}</p>
                  <p className="mt-1.5 max-w-[42rem]">{resource.description}</p>
                  {resource.link_checked_on && <p className="mt-1.5 text-[0.9rem] text-soft">Link checked {formatDate(resource.link_checked_on)}</p>}
                  {resource.is_demo && <p className="mt-2"><DemoLabel /></p>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
