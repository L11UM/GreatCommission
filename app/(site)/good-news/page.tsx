import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/story";

export const metadata: Metadata = {
  title: "The good news",
  description: "What Christians call the gospel, in the words of the Bible, and what to do next.",
  alternates: { canonical: "/good-news" },
};

const parts = [
  { say: "God made you and loves you.", verse: "For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life.", reference: "John 3:16" },
  { say: "We have all turned away from him.", verse: "for all have sinned, and fall short of the glory of God", reference: "Romans 3:23" },
  { say: "Jesus died for our sins and rose again.", verse: "Christ died for our sins according to the Scriptures, that he was buried, that he was raised on the third day according to the Scriptures", reference: "1 Corinthians 15:3–4" },
  { say: "Forgiveness is a gift. You can’t earn it.", verse: "for by grace you have been saved through faith, and that not of yourselves; it is the gift of God, not of works, that no one would boast.", reference: "Ephesians 2:8–9" },
  { say: "It is offered to you.", verse: "if you will confess with your mouth that Jesus is Lord, and believe in your heart that God raised him from the dead, you will be saved.", reference: "Romans 10:9" },
];

export default function GoodNews() {
  return (
    <>
      <PageTitle title="The good news">
        <p>Missions exists because of a message. This is what it says, in the words of the Bible.</p>
      </PageTitle>
      <div className="page">
        <ol>
          {parts.map((part) => (
            <li key={part.reference} className="grid gap-x-12 gap-y-4 border-t border-ink py-9 md:grid-cols-12">
              <h2 className="text-[length:var(--text-section)] md:col-span-4">{part.say}</h2>
              <figure className="md:col-span-8">
                <blockquote className="font-serif text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.12] text-forest">“{part.verse}”</blockquote>
                <figcaption className="mt-3 text-soft">{part.reference}</figcaption>
              </figure>
            </li>
          ))}
        </ol>
        <p className="border-t border-ink pt-4 text-[0.95rem] text-soft">Verses from the World English Bible.</p>

        <div className="prose mt-14 md:ml-[33.333%]">
          <h2>If you want to follow Jesus</h2>
          <p>Talk to God in your own words. Tell him you believe Jesus died for you and rose again, ask him to forgive you, and tell him you want to follow him. There are no special words to get right.</p>
          <h2>What to do next</h2>
          <ul>
            <li><strong>Read about Jesus.</strong> Start with the book of John. You can find it <Link href="/bible-in-any-language">in your own language</Link>.</li>
            <li><strong>Tell someone.</strong> A Christian you trust can pray with you and answer questions.</li>
            <li><strong>Find a church.</strong> Look for one that teaches the Bible and cares for people. Visit more than once.</li>
          </ul>
          <h2>If you’re not sure</h2>
          <p>Bring your doubts and questions with you. Read John for yourself and ask God to show you whether it’s true. You can also <Link href="/contact">write to us</Link>.</p>
          <p>If following Jesus could put you in danger where you live, think about your safety first. Be careful who you tell, and clear your browser history if someone else uses this device.</p>
        </div>
      </div>
    </>
  );
}
