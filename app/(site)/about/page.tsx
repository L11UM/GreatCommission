import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/story";

export const metadata: Metadata = {
  title: "About",
  description: "What Great Commission Network is, who it serves and how it works.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <PageTitle title="About GCN" />
      <div className="page">
        <p className="max-w-[62rem] border-t border-ink pt-6 font-serif text-[length:var(--text-title)] font-medium leading-[1.06] text-forest">
          Great Commission Network exists to connect Christians with the people, stories, organizations, and opportunities
          advancing the Gospel around the world.
        </p>
        <div className="prose mt-12 md:ml-[33.333%]">
          <h2>What you’ll find here</h2>
          <p>
            GCN is a news publication and a guide to missions. We report on what is happening, publish firsthand accounts
            from people serving, and point you to organizations and resources worth knowing.
          </p>
          <h2>Who it’s for</h2>
          <p>
            Christians who care about missions, people wondering whether to serve, missionaries themselves, and the
            churches, organizations, donors and volunteers who stand behind them.
          </p>
          <h2>How we work</h2>
          <p>
            Every article says what kind of article it is and where its information came from. Missionaries decide what we
            share about them. Our <Link href="/editorial-standards">Editorial Standards</Link> set out the rules we follow.
          </p>
          <h2>What we’re not</h2>
          <p>
            GCN isn’t a church, a mission agency or a fundraising organization. We don’t send missionaries or collect
            donations. When we link to groups that do, your dealings are with them.
          </p>
          <p>Questions? <Link href="/contact">Write to us</Link>.</p>
        </div>
      </div>
    </>
  );
}
