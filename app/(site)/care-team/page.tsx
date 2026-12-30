import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/components/print-button";
import { Share } from "@/components/share";
import { OutsideLinks, PageTitle } from "@/components/story";
import { siteUrl } from "@/lib/env";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Build a care team for a missionary",
  description: "A kit for churches: who does what, the first meeting, a yearly rhythm, better questions to ask, what to do in a crisis, and where missionaries can find counseling.",
  alternates: { canonical: "/care-team" },
};

const start = [
  ["Ask the missionary first.", "Tell them what you’re offering, and ask what would help. Let them choose at least some of the team. People need to be honest with this group, so they have to trust it."],
  ["Find four to eight people.", "Look for steady people who keep confidences, not only the ones who love missions. Include someone the children like, if there are children."],
  ["Ask for a whole term.", "Say plainly how long it is, often two to four years. If someone has to step down, replace them soon and tell the missionary who’s new."],
  ["Meet before they leave.", "Eat together. Go through the first meeting below. It’s much harder to build trust later over a bad connection."],
  ["Put the team in front of the church.", "Introduce the team when you pray over the missionary. Everyone should know whom to ask for news."],
];

const roles = [
  ["Leader", "Calls the team together, keeps the promises on this page, and talks with the missionary’s organization."],
  ["Listener", "Talks with the missionary every month, and hears how they are before asking about the work. For a couple, choose a listener for each."],
  ["Prayer", "Gathers requests, checks what may be shared, and gets people praying. Tells the missionary when they do."],
  ["Practical help", "Looks after mail, a car, storage, parcels, errands and airport runs."],
  ["Children and family", "Remembers birthdays and exams, sends mail to each child by name, and looks in on parents left at home."],
  ["Link to the church", "Keeps the missionary in front of the church, and the church in front of the missionary. Checks everything against the safety list first."],
];

const agree = [
  "How do you like to talk, and how often? Which app is safe to use?",
  "Which words and names should we never write down?",
  "What may we share with the church? What stays with this team? What stays with one person?",
  "What does it look like when you’re not doing well? Who usually notices first?",
  "May we call your team leader or organization if we’re worried about you? Who is the right person?",
  "If there’s an emergency, whom do we call, in what order?",
];

const rhythm = [
  ["Every week", "One short message that needs no answer. Say what you prayed, or send news from home. Take turns."],
  ["Every month", "The listener calls. The team meets for an hour, in person or online, to pray and share out what needs doing."],
  ["Every three months", "Ask the missionary, “What should we do more of? What should we stop?” Give the church an update they’ve approved."],
  ["Every year", "Mark birthdays, anniversaries and the hard dates, such as a death in the family. Send a parcel before Christmas, after asking what gets through customs. If you can, visit, and go to be with them, not to be shown around."],
];

const questions = [
  ["Rest", ["When did you last have a whole day off?", "How are you sleeping?"]],
  ["Home", ["What has been good in your marriage lately? What has been hard?", "If you’re single, who do you eat with? Who knows when you’ve had a bad day?", "How is each of the children, one at a time?"]],
  ["Team", ["Is there anyone you’re avoiding?", "Do you feel supported by your leader?"]],
  ["Faith", ["What have you been saying to God lately?", "Where does he seem far away?"]],
  ["Work", ["What takes the most out of you?", "What are you pretending is fine?"]],
];

const signs = [
  "They go quiet, or their updates get shorter and more cheerful at once.",
  "They stop resting, or can’t seem to get going.",
  "They speak bitterly about local people, teammates or the church.",
  "They’re sleeping badly, ill often, drinking more, or short with the family.",
  "They say they feel like a failure, or that everyone would be better off without them.",
];

const crisis: { when: string; act: React.ReactNode }[] = [
  {
    when: "Someone may be thinking of ending their life",
    act: (
      <>
        <p>
          Take it seriously. Ask them plainly, “Are you thinking about suicide?” Listen, stay with them or on the line, and don’t promise to keep it secret. If they’re in danger now, call the emergency
          number where they are, or get someone nearby to them.
        </p>
        <p className="mt-3">
          <a className="link" rel="noopener" href="https://findahelpline.com/">Find A Helpline</a> lists free crisis lines in more than 175 countries. In the United States, call or text{" "}
          <a className="link" href="tel:988">988</a>. Then tell their organization’s care staff.
        </p>
      </>
    ),
  },
  {
    when: "A child or adult may have been abused",
    act: (
      <p>
        First, make sure they’re safe. Believe them enough to act. Report it to the authorities and to the person responsible for child or personal safety at the organization. Don’t investigate it yourselves, question a child
        over and over, or warn the person accused. Never keep it quiet to protect the ministry.
      </p>
    ),
  },
  {
    when: "War, disaster, arrest or kidnapping",
    act: (
      <p>
        Call the organization and follow its plan. Choose one person to speak with it and with the family. Post nothing, not even a prayer request, until the organization says it’s safe. Don’t talk to
        reporters, send money or try to negotiate on your own.
      </p>
    ),
  },
  {
    when: "They want to come home",
    act: (
      <p>
        This may not be an emergency, but it matters. Listen for longer than feels natural. Ask whether they’re safe, whether they’ve rested, and who else knows. Don’t push them to stay or rush them back. If they do leave, meet
        them at the airport. They haven’t let you down.
      </p>
    ),
  },
];

const returning = [
  ["Before", "Ask what they’re dreading. Find a place to live, a car, a phone, and a school if they need one. Fill the fridge."],
  ["The first month", "Let them rest. Don’t ask them to speak yet. Someone should sit with them in church, so they don’t face it alone."],
  ["After that", "Ask for stories, and then ask again in three months. Pay for debriefing with someone trained, and for counseling if they want it. Coming home can feel lonelier than leaving."],
];

export default function CareTeam() {
  // Barnabas International's notice, read on December 30, 2026.
  const barnabasPaused = new Date() < new Date("2027-01-12T00:00:00Z");
  const help = [
    {
      name: "Barnabas International",
      url: "https://barnabas.org/care-for-global-workers/",
      note: `Video calls, visits, debriefing and short-term counseling for missionaries living outside their home country, and care for their children.${barnabasPaused ? " New requests are paused until January 11, 2027." : ""}`,
    },
    { name: "Alongside", url: "https://www.alongsidecares.net/", note: "Three-week counseling retreats in Michigan for missionaries, pastors and their families, with programs for children." },
    { name: "Link Care", url: "https://www.linkcare.org/", note: "A four-week counseling program in California for missionaries and pastors, for individuals, couples and families." },
    { name: "Mission Training International", url: "https://www.mti.org/", note: "Debriefing for missionaries, with their children, during a change or after coming home." },
  ];

  return (
    <>
      <PageTitle title="Build a care team">
        <p>One missionary, a handful of friends, and an hour or two a month. It could be the reason someone is still there in ten years.</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-base">
          <PrintButton label="Print the kit" />
          <a className="link print:hidden" href="#help">Are you the one who needs care?</a>
        </div>
      </PageTitle>

      <section className="page">
        <figure className="border-y border-rule py-8">
          <blockquote className="max-w-[58rem] font-serif text-[length:var(--text-section)] font-medium leading-[1.12] text-forest">However you did well that you shared in my affliction.</blockquote>
          <figcaption className="mt-3 text-soft">Paul, to the church that kept helping him. Philippians 4:14, World English Bible</figcaption>
        </figure>
      </section>

      <Part id="start" title="How to start">
        <ol>
          {start.map(([what, how], at) => (
            <Row key={what} heading={<><span aria-hidden="true" className="mr-3 text-forest">{at + 1}</span>{what}</>}><p>{how}</p></Row>
          ))}
        </ol>
      </Part>

      <Part id="roles" title="Who does what" intro="One person can hold two roles, but not more.">
        <ul>
          {roles.map(([role, job]) => (
            <Row key={role} heading={role}>
              <p>{job}</p>
              <p className="mt-5 hidden border-b border-ink print:block">Name:</p>
            </Row>
          ))}
        </ul>
      </Part>

      <Part id="first-meeting" newSheet title="Your first meeting" intro="Meet with the missionary for two hours. Eat first. Then ask these, write down the answers, and keep them somewhere private. Finish by praying for each person by name.">
        <ol>
          {agree.map((question, at) => (
            <li key={question} className="flex break-inside-avoid gap-4 border-t border-rule py-4 text-[1.1rem]">
              <span aria-hidden="true" className="w-6 shrink-0 font-serif text-[1.5rem] leading-tight text-forest">{at + 1}</span>
              <span className="flex-1">{question}<span className="mt-9 hidden border-b border-ink print:block" /><span className="mt-9 hidden border-b border-ink print:block" /></span>
            </li>
          ))}
        </ol>
      </Part>

      <Part id="rhythm" title="Keep a steady rhythm" intro="Small and regular is better than big and rare.">
        <ul>{rhythm.map(([when, what]) => <Row key={when} heading={when}><p>{what}</p></Row>)}</ul>
      </Part>

      <Part id="questions" title="Ask better questions" intro="Choose one or two, not all of them. Then be quiet. You don’t need to fix what you hear, and you shouldn’t repeat it without asking.">
        <ul>
          {questions.map(([about, list]) => (
            <Row key={about as string} heading={about}><ul className="space-y-1.5">{(list as string[]).map((question) => <li key={question}>{question}</li>)}</ul></Row>
          ))}
        </ul>
      </Part>

      <section aria-labelledby="crisis" className="print-urls mt-20 bg-forest py-14 text-paper md:py-20 print:mt-0 print:break-before-page print:bg-transparent print:py-0 print:text-ink [&_.link]:text-paper print:[&_.link]:text-ink">
        <div className="page">
          <h2 id="crisis" className="text-[length:var(--text-title)]">When something is wrong</h2>
          <div className="mt-8 grid gap-x-14 gap-y-6 md:grid-cols-12 print:mt-4">
            <div className="md:col-span-5">
              <h3 className="text-[1.75rem]">Watch for a change</h3>
              <ul className="mt-3">{signs.map((sign) => <li key={sign} className="break-inside-avoid border-t border-moss py-3">{sign}</li>)}</ul>
              <p className="border-t border-moss pt-3">Any one of these can have a simple cause. Call, say what you’ve noticed, and ask.</p>
            </div>
            <dl className="md:col-span-7">
              {crisis.map(({ when, act }) => (
                <div key={when} className="break-inside-avoid border-t border-moss py-5 print:py-3 first:border-t-0 first:pt-0">
                  <dt className="font-serif text-[1.75rem] print:text-[1.35rem] font-medium leading-tight">{when}</dt>
                  <dd className="mt-2 max-w-[42rem]">{act}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <Part id="home" title="When they come home">
        <ul>{returning.map(([when, what]) => <Row key={when} heading={when}><p>{what}</p></Row>)}</ul>
      </Part>

      <section aria-labelledby="help" className="print-urls page mt-16 print:mt-8">
        <h2 id="help" className="front text-[length:var(--text-section)]">Care for missionaries</h2>
        <div className="mt-3 mb-6 max-w-[46rem] space-y-3">
          <p>
            If you’re a missionary and you’re worn out, you’re not weak, and you’re not the only one. When Elijah had had enough, God gave him sleep and food before he gave him anything more to do. Tell one person today.
          </p>
          <p>
            These groups work with missionaries. Ask about cost, privacy and what they’d tell your organization before you begin. If you or someone else is in danger, use{" "}
            <a className="link" rel="noopener" href="https://findahelpline.com/">Find A Helpline</a> or local emergency services first.
          </p>
        </div>
        <OutsideLinks items={help} />
        <p className="mt-4 max-w-[46rem] text-[0.95rem] text-soft">GCN read each group’s own website on December 30, 2026, and hasn’t used or reviewed their care. Their dates and terms can change.</p>
      </section>

      <section aria-labelledby="more" className="page mt-16 print:hidden">
        <h2 id="more" className="front mb-4 text-[length:var(--text-section)]">Learn from churches that do this</h2>
        <OutsideLinks
          items={[
            { name: "Park Street Church", url: "https://parkstreet.org/wp-content/uploads/2025/04/MISSIONARY-CARE-TEAMS-HANDBOOK-2024-Edition.pdf", note: "The handbook this Boston church gives its own care teams (PDF)." },
            { name: "Advocacy Teams 101", url: "https://www.imb.org/2019/01/30/advocacy-teams-101/", note: "A short introduction from the International Mission Board." },
          ]}
        />
        <div className="mt-10 grid gap-x-14 gap-y-8 md:grid-cols-2">
          <p className="max-w-[38rem]">
            Before anyone posts about your missionary, go through the <Link className="link" href="/for-churches#safety">safety list</Link>. If you’ve been on a care team, or needed one,{" "}
            <Link className="link" href="/contact">tell us what we missed</Link>.
          </p>
          <Share url={`${siteUrl}/care-team`} title="How to build a care team for a missionary" />
        </div>
      </section>
    </>
  );
}

function Part({ id, title, intro, newSheet, children }: { id: string; title: string; intro?: string; /** Starts a new page when printed. */ newSheet?: boolean; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={`page mt-16 ${newSheet ? "print:mt-0 print:break-before-page" : "print:mt-8"}`}>
      <h2 id={id} className="front text-[length:var(--text-section)]">{title}</h2>
      {intro && <p className="mt-3 max-w-[46rem]">{intro}</p>}
      <div className="mt-5 border-b border-rule">{children}</div>
    </section>
  );
}

function Row({ heading, children }: { heading: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="grid break-inside-avoid gap-x-14 gap-y-1.5 border-t border-rule py-5 md:grid-cols-12">
      <h3 className="text-[1.65rem] md:col-span-5">{heading}</h3>
      <div className="max-w-[44rem] md:col-span-7">{children}</div>
    </li>
  );
}
