import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/components/print-button";
import { DispatchBand } from "@/components/signup";
import { OutsideLinks, PageTitle } from "@/components/story";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Become a Missionary",
  description: "A step-by-step path for Christians thinking about missionary service, with questions to talk through and organizations that can help.",
  alternates: { canonical: "/become-a-missionary" },
};

const questions = [
  { ask: "What makes you think this may be for you?", why: "Put it in a sentence or two. Talk about it with people who know you well enough to disagree." },
  { ask: "Where are you serving now?", why: "Most of what you would do elsewhere, you can begin in your own church and neighborhood." },
  { ask: "What does your church think?", why: "Churches send and support missionaries. Bring your leaders in early, before you’ve chosen a place or an organization." },
  { ask: "Are you thinking of weeks, months or years?", why: "Short trips and long-term service call for different preparation, funding and commitments." },
  { ask: "Who would go with you, and who would stay?", why: "Speak openly with your spouse, children, parents and anyone who depends on you." },
];

const askThem = [
  { about: "Beliefs and purpose", ask: ["What do you believe, and what must I agree to in writing?", "What are you trying to see happen, and how do you know if it is?"] },
  { about: "My church", ask: ["What part does my church have in sending me, and who decides where I go?", "How do you work with churches that are already there?"] },
  { about: "Daily life on the field", ask: ["Who would lead me, and how often would we talk?", "How do you help people learn the language and culture?", "May I speak with someone who left, as well as someone who stayed?"] },
  { about: "Money", ask: ["How much would I need to raise, and what does it cover?", "What share goes to administration, and may I see your latest financial statements?"] },
  { about: "Care and safety", ask: ["What happens if I or my children are ill, or there is a crisis?", "How do you protect children, and how do you handle reports of abuse?", "What help do you give people when they come home?"] },
];

export default function BecomeAMissionary() {
  return (
    <>
      <PageTitle title="Become a Missionary">
        <p>
          Thinking about missionary service? Follow the path from your first questions to your first year, one step at a time.
        </p>
        <p className="mt-5"><Link className="button" href="/become-a-missionary/path">Find your next step</Link></p>
        <p className="mt-5">
          Have a country in mind? <Link className="link" href="/pray#all">Choose it from the list</Link> for steps and organizations that fit.
        </p>
      </PageTitle>
      <section className="page">
        <figure className="border-y border-rule py-10">
          <blockquote className="max-w-[64rem] font-serif text-[length:var(--text-title)] font-medium leading-[1.05] text-forest">
            Go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy
            Spirit, teaching them to observe all things that I commanded you.
          </blockquote>
          <figcaption className="mt-5 text-soft">Matthew 28:19–20, World English Bible</figcaption>
        </figure>
      </section>
      <section aria-labelledby="questions" className="page mt-16">
        <h2 id="questions" className="front text-[length:var(--text-section)]">Five things to talk over first</h2>
        <dl className="mt-4 border-b border-rule">
          {questions.map((item) => (
            <div key={item.ask} className="grid gap-x-12 gap-y-1 border-t border-rule py-5 md:grid-cols-12">
              <dt className="font-serif text-[1.65rem] font-medium leading-tight md:col-span-6">{item.ask}</dt>
              <dd className="md:col-span-6">{item.why}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="help" className="page mt-16">
        <h2 id="help" className="front mb-4 text-[length:var(--text-section)]">Organizations that can help</h2>
        <OutsideLinks
          items={[
            { name: "Perspectives", url: "https://www.perspectives.org/", note: "A fifteen-lesson course on God’s global purpose and your part in it, taught through local classes." },
            { name: "Mission Training International", url: "https://www.mti.org/", note: "Training before you go, covering language learning and living across cultures, and debriefing when you return." },
            { name: "Missio Nexus", url: "https://missionexus.org/", note: "A network of mission agencies and churches in North America. A good place to find out who sends missionaries." },
          ]}
        />
      </section>
      <section aria-labelledby="ask" className="page mt-16">
        <div className="front flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="ask" className="text-[length:var(--text-section)]">Twelve questions to ask before you join</h2>
          <PrintButton />
        </div>
        <p className="mt-3 max-w-[42rem]">Ask every organization you talk to, and compare the answers. A good one will welcome the questions.</p>
        <dl className="mt-5 border-b border-rule">
          {askThem.map((group) => (
            <div key={group.about} className="grid break-inside-avoid gap-x-12 gap-y-2 border-t border-rule py-5 md:grid-cols-12">
              <dt className="font-serif text-[1.65rem] font-medium leading-tight md:col-span-4">{group.about}</dt>
              <dd className="md:col-span-8"><ul className="space-y-2">{group.ask.map((question) => <li key={question}>{question}</li>)}</ul></dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 max-w-[42rem]">
          For longer lists, see <a className="link" rel="noopener" href="https://pioneers.org/article/21-questions-to-ask-a-mission-agency">Pioneers</a> and{" "}
          <a className="link" rel="noopener" href="https://crossworld.org/blog/details/23-questions-to-ask-before-joining-a-mission-agency">Crossworld</a>.
        </p>
      </section>
      <DispatchBand source="become-a-missionary" />
    </>
  );
}
