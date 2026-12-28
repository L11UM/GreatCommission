import type { Metadata } from "next";
import Link from "next/link";
import { DispatchBand } from "@/components/signup";
import { PageTitle } from "@/components/story";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "The Bible in any language",
  description: "Find Scripture to read, hear or watch in someone else’s language, free, and share it well.",
  alternates: { canonical: "/bible-in-any-language" },
};

const tools = [
  { need: "They like to read", name: "Bible.com", url: "https://www.bible.com/languages", how: "Choose their language, then a translation. The YouVersion Bible app from the same people puts it on a phone." },
  { need: "They’d rather listen", name: "Global Recordings Network", url: "https://globalrecordings.net/en/search/language", how: "Search for the language to hear Bible stories and teaching. Useful for languages with little written Scripture, and for people who don’t read." },
  { need: "They’d rather watch", name: "Jesus Film Project", url: "https://www.jesusfilm.org/watch/", how: "Watch films about the life of Jesus with no account. Change the language inside the player." },
  { need: "You can’t find their language", name: "Find a Bible", url: "https://find.bible/", how: "A directory of Bibles, audio and film by language and country. It tells you what exists and where to get it." },
];

const steps = [
  ["Ask which language they love best.", "The language someone speaks at home may not be their country’s main one. Ask what they call it, and how to spell it."],
  ["Listen before you share.", "Learn their name, their family and their story. Friendship isn’t a step on the way to something else."],
  ["Offer, don’t push.", "“I found part of the Bible in your language. Would you like to see it?” Let no be a fine answer."],
  ["Start with a story.", "Luke and John are good places to begin. Read or listen to a short part together and ask what they notice."],
  ["Think about their safety.", "In some families and countries, being seen with a Bible is dangerous. Ask before you send links, messages or gifts."],
];

export default function BibleInAnyLanguage() {
  return (
    <>
      <PageTitle title="The Bible in any language">
        <p>A neighbor, a classmate or a coworker may speak a language you’ve never heard of. There’s a good chance you can find Scripture in it today, for free.</p>
      </PageTitle>
      <section aria-labelledby="tools" className="page">
        <h2 id="tools" className="front text-[length:var(--text-section)]">Find it</h2>
        <ul className="mt-4 border-b border-rule">
          {tools.map((tool) => (
            <li key={tool.url} className="grid gap-x-12 gap-y-1 border-t border-rule py-6 md:grid-cols-12">
              <h3 className="text-[clamp(1.8rem,3vw,2.5rem)] md:col-span-5">{tool.need}</h3>
              <div className="md:col-span-7">
                <a className="link text-[1.2rem] font-semibold" href={tool.url} rel="noopener">{tool.name}</a>
                <p className="mt-1 max-w-[40rem]">{tool.how}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="share" className="page mt-16">
        <h2 id="share" className="front text-[length:var(--text-section)]">Share it well</h2>
        <ol className="mt-4 border-b border-rule">
          {steps.map(([what, why]) => (
            <li key={what} className="grid gap-x-12 gap-y-1 border-t border-rule py-5 md:grid-cols-12">
              <h3 className="text-[1.65rem] md:col-span-5">{what}</h3>
              <p className="max-w-[40rem] md:col-span-7">{why}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6">Want to explain the message itself? <Link className="link" href="/good-news">Read the good news in Scripture’s own words</Link>.</p>
      </section>
      <DispatchBand source="bible-in-any-language" />
    </>
  );
}
