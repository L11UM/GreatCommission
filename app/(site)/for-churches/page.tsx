import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/components/print-button";
import { DispatchBand } from "@/components/signup";
import { OutsideLinks, PageTitle } from "@/components/story";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "For churches",
  description: "Practical help for churches: praying for the nations, caring for the missionaries you support, and keeping them safe online.",
  alternates: { canonical: "/for-churches" },
};

const care = [
  ["Write without asking for anything.", "Say what you prayed for them this week. Add that they don’t need to reply."],
  ["Ask better questions.", "Try “What has been hard this month?” or “What do you miss?” before “How many people came?”"],
  ["Remember the whole family.", "Know the children’s names and birthdays. Ask how each person is, not only the one who preaches."],
  ["Be steady with money.", "Give what you promised, when you promised it. If your church has to change its support, tell them early and in person."],
  ["Plan for their return.", "Coming home can be harder than leaving. Help with housing, a car and school, and give them time to rest before you ask them to speak."],
  ["Give one person the job.", "Everyone’s responsibility is easily forgotten. Name someone who will call, write and report back to the church."],
];

const safety = [
  "Ask the missionary what you may share, where, and with whom. Ask again each time something changes.",
  "Leave their full name, photo, city and organization out of anything public, unless they have agreed to each one.",
  "Name a wide region, such as “North Africa”, instead of a country.",
  "Check your livestream, sermon recordings, bulletins and old web pages. They stay searchable for years.",
  "Never share details about local believers. They can’t leave if something goes wrong.",
  "Use the words they use. If they avoid terms such as “missionary” or “church” in messages, avoid them too.",
  "Don’t forward their newsletter or post it online without permission.",
  "Turn off location on photos, and look for signs, uniforms and landmarks in the background.",
];

export default function ForChurches() {
  return (
    <>
      <PageTitle title="For churches">
        <p>Missionaries are sent and kept going by ordinary churches. Here is what helps, starting this Sunday.</p>
      </PageTitle>

      <section aria-labelledby="pray" className="page">
        <div className="front grid gap-x-12 gap-y-4 md:grid-cols-12">
          <h2 id="pray" className="text-[length:var(--text-section)] md:col-span-5">Pray for one nation each Sunday</h2>
          <div className="space-y-3 md:col-span-7">
            <p>It takes two minutes. Open <Link className="link" href="/pray">today’s nation</Link>, or choose one your church is connected to. Read the verse aloud, pray the prayer, then leave a moment of silence.</p>
            <p>Every nation’s page prints, so you can hand it to a small group, a Sunday school class or someone who prays at home.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="care" className="page mt-16">
        <h2 id="care" className="front text-[length:var(--text-section)]">Care for the missionaries you know</h2>
        <ul className="mt-4 border-b border-rule">
          {care.map(([what, how]) => (
            <li key={what} className="grid break-inside-avoid gap-x-12 gap-y-1 border-t border-rule py-5 md:grid-cols-12">
              <h3 className="text-[1.65rem] md:col-span-5">{what}</h3>
              <p className="max-w-[40rem] md:col-span-7">{how}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[46rem] text-[1.15rem] leading-relaxed">
          Better still, give each missionary a small team. The <Link className="link" href="/care-team">care team kit</Link> covers roles, a first meeting, a yearly rhythm, and what to do in a crisis.
        </p>
      </section>

      <section aria-labelledby="safety" className="mt-20 bg-forest py-14 text-paper md:py-20 print:bg-transparent print:text-ink">
        <div className="page">
          <h2 id="safety" className="max-w-[52rem] text-[length:var(--text-title)]">Before you post about a missionary</h2>
          <p className="mt-5 max-w-[42rem] text-[1.15rem] leading-relaxed">
            One post can end someone’s work, or put local believers in danger. If your missionary serves where the gospel is
            restricted, go through this list with everyone who handles your website, slides and social media.
          </p>
          <ul className="mt-9 grid gap-x-12 md:grid-cols-2">
            {safety.map((item) => <li key={item} className="break-inside-avoid border-t border-moss py-4">{item}</li>)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="more" className="page mt-16">
        <h2 id="more" className="front mb-4 text-[length:var(--text-section)]">More on keeping people safe</h2>
        <OutsideLinks
          items={[
            { name: "WorldVenture", url: "https://worldventure.com/safely-caring-for-your-missionary/", note: "What to do and avoid when you support someone in a restricted country." },
            { name: "Church of the Nazarene", url: "https://nazarene.org/news/what-churches-should-know-protecting-their-missionaries/", note: "How to set up habits in your church that protect missionaries online." },
          ]}
        />
        <div className="mt-8"><PrintButton label="Print for your team" /></div>
      </section>
      <DispatchBand source="for-churches" />
    </>
  );
}
