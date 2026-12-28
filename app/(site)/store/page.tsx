import type { Metadata } from "next";
import Link from "next/link";
import { DispatchBand } from "@/components/signup";
import { PageTitle } from "@/components/story";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Store",
  description: "The GCN store is not open yet. Here is what it will carry and what we will tell you before you buy.",
  alternates: { canonical: "/store" },
};

export default function Store() {
  return (
    <>
      <PageTitle title="Store">
        <p>Nothing is for sale yet. The store will carry a small range of books, clothing, hats and accessories.</p>
      </PageTitle>
      <section className="page grid gap-x-12 gap-y-10 md:grid-cols-12">
        <div className="border-t border-ink pt-4 md:col-span-6">
          <h2 className="text-[length:var(--text-section)]">What we’ll tell you</h2>
          <p className="mt-3 max-w-[34rem]">When the store opens, it will say who sells each product and exactly where the money goes, before you buy.</p>
        </div>
        <div className="border-t border-ink pt-4 md:col-span-6">
          <h2 className="text-[length:var(--text-section)]">Looking for a book now?</h2>
          <p className="mt-3 max-w-[34rem]">Our <Link className="link" href="/resources">Resources</Link> section links to books, courses and tools from their own publishers.</p>
        </div>
      </section>
      <DispatchBand source="store" />
    </>
  );
}
