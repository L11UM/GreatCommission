import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, WholePath } from "@/components/path";
import { PrintButton } from "@/components/print-button";
import { Share } from "@/components/share";
import { PageTitle } from "@/components/story";
import { siteUrl } from "@/lib/env";

export const metadata: Metadata = {
  title: "From maybe to sent",
  description: "A step-by-step path for anyone thinking about becoming a missionary: praying, telling your church, clearing debt, choosing an organization, raising support and getting through the first year.",
  alternates: { canonical: "/become-a-missionary/path" },
};

export default function Path() {
  return (
    <>
      <PageTitle title="From maybe to sent">
        <p>You don’t have to work out the whole thing today. Say where you are, and take the next step.</p>
      </PageTitle>
      <NextStep />
      <section aria-labelledby="whole" className="page mt-16">
        <div className="front flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="whole" className="text-[length:var(--text-section)]">The whole path</h2>
          <PrintButton label="Print it for your pastor" />
        </div>
        <p className="mt-3 max-w-[46rem]">
          Go through it with someone from your church. There’s no set speed. Many people stop along the way to pray, pay off a loan or care for family, and some find that God wants them
          to send others. That counts too.
        </p>
        <WholePath />
      </section>
      <section aria-labelledby="wrong" className="page mt-16 grid gap-x-14 gap-y-8 print:hidden md:grid-cols-2">
        <div>
          <h2 id="wrong" className="text-[length:var(--text-section)]">Have you walked this already?</h2>
          <p className="mt-3 max-w-[38rem]">
            GCN wrote this path, and missionaries know better than we do. What nearly made you quit? What did you need in your first year?{" "}
            <Link className="link" href="/contact">Tell us</Link>, and we’ll improve it. Please leave out names and places that could put anyone at risk.
          </p>
        </div>
        <Share url={`${siteUrl}/become-a-missionary/path`} title="From maybe to sent: a path for new missionaries" />
      </section>
    </>
  );
}
