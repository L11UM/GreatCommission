import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, TypeLabel } from "@/components/story";
import { type ArticleType, articleTypes } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Editorial Standards",
  description: "How GCN labels stories, checks sources, protects missionaries and handles money and corrections.",
  alternates: { canonical: "/editorial-standards" },
};

export default function EditorialStandards() {
  return (
    <>
      <PageTitle title="Editorial Standards">
        <p>You should be able to tell what you’re reading, where it came from, and who agreed to it being published.</p>
      </PageTitle>
      <div className="page">
        <section aria-labelledby="labels">
          <h2 id="labels" className="front text-[length:var(--text-section)]">What our labels mean</h2>
          <dl className="mt-4 border-b border-rule">
            {(Object.keys(articleTypes) as ArticleType[]).map((type) => (
              <div key={type} className="grid gap-x-12 gap-y-1 border-t border-rule py-4 md:grid-cols-12">
                <dt className="md:col-span-4"><TypeLabel type={type} /></dt>
                <dd className="md:col-span-8">{articleTypes[type].meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="prose mt-14 md:ml-[33.333%]">
          <h2>Truthfulness</h2>
          <p>We don’t invent news, quotes, sources, statistics, testimonies, prayer requests, people or organizations.</p>
          <p>
            Articles name their author, date and original source. When we summarize someone else’s reporting, we write it in
            our own words and link to theirs. Statistics carry their source and date. We call a people group “unreached” only
            when a named source classifies it that way.
          </p>
          <h2>Protecting missionaries</h2>
          <p>
            Some people we write about could be harmed by a careless detail. We publish a missionary’s name, photo, location
            or story only with their recorded consent to each. Many appear under a changed name, and we say so.
          </p>
          <p>
            We name regions, never exact places, and we may hold a report until the people in it are safe. We remove location
            data from photographs. If someone withdraws consent, we take the material down.
          </p>
          <h2>Artificial intelligence</h2>
          <p>
            AI tools may help us draft or summarize. They never supply quotes, testimonies, prayer requests or facts without a
            source, and nothing is published, emailed or posted until a person has reviewed it.
          </p>
          <h2>Money</h2>
          <p>
            GCN doesn’t process donations. When we point to a place to give, we say who receives the gift and whether GCN is
            compensated.
          </p>
          <h2>Corrections and takedowns</h2>
          <p>
            If something is wrong, or puts someone at risk, <Link href="/contact">tell us</Link>. We correct errors on the
            article itself. Requests that involve someone’s safety come first.
          </p>
        </div>
      </div>
    </>
  );
}
