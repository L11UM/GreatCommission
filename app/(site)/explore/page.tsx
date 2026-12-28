import type { Metadata } from "next";
import { DispatchBand } from "@/components/signup";
import { OutsideLinks, PageTitle } from "@/components/story";
import { unMemberStates } from "@/lib/nations";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Explore the nations",
  description: "Where to learn about countries, people groups, Bible translation and prayer for the nations.",
  alternates: { canonical: "/explore" },
};

export default function Explore() {
  return (
    <>
      <PageTitle title="Explore the nations">
        <p>
          We’re building a searchable directory of countries, regions and people groups, with Bible translation progress,
          related resources and ways to pray. It isn’t ready yet. These organizations already do this work well.
        </p>
      </PageTitle>
      <section aria-labelledby="start" className="page">
        <h2 id="start" className="front mb-4 text-[length:var(--text-section)]">Where to look now</h2>
        <OutsideLinks
          items={[
            { name: "Joshua Project", url: "https://joshuaproject.net/", note: "Research on people groups worldwide, including which ones it classifies as unreached and why." },
            { name: "Operation World", url: "https://operationworld.org/", note: "A prayer guide to every nation, with country profiles, a prayer calendar and a daily email." },
            { name: "Wycliffe: Bible translation progress", url: "https://www.wycliffe.org/progress", note: "Current figures on which languages have Scripture and where translation is under way." },
            { name: "SIL Global", url: "https://www.sil.org/", note: "Language research, literacy and Bible translation carried out with local communities." },
            { name: "Lausanne Movement", url: "https://lausanne.org/", note: "Reports and papers on the state of global mission, plus networks organized by issue and region." },
          ]}
        />
      </section>
      <section aria-labelledby="unreached" className="page mt-16">
        <div className="grid gap-x-12 gap-y-4 md:grid-cols-12">
          <h2 id="unreached" className="text-[length:var(--text-section)] md:col-span-5">What does “unreached” mean?</h2>
          <div className="space-y-4 md:col-span-7">
            <p>
              It’s a technical term, not a description of whether anyone in a place has heard of Jesus. Joshua Project
              uses it for a people group in which no more than 2 percent are evangelical and no more than 5 percent are
              Christian adherents of any kind. Both must be true.
            </p>
            <p>Other researchers draw the line differently. When GCN calls a group unreached, we’ll name the source that classifies it that way.</p>
            <p className="text-[0.95rem] text-soft">
              Source: <a className="link" href="https://joshuaproject.net/help/definitions" rel="noopener">Joshua Project definitions</a>, checked December 28, 2026
            </p>
          </div>
        </div>
      </section>
      <section aria-labelledby="names" className="mt-20 bg-forest py-14 text-paper md:py-20">
        <div className="page">
          <h2 id="names" className="mb-8 text-[length:var(--text-title)]">193 member states of the United Nations</h2>
          <ul className="nations">{unMemberStates.map((name) => <li key={name}>{name} </li>)}</ul>
          <p className="mt-8 max-w-[44rem]">
            This list follows UN membership, so it leaves out territories and places that are not member states. The
            directory will cover them too.
          </p>
        </div>
      </section>
      <DispatchBand source="explore" />
    </>
  );
}
