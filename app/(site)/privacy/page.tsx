import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/story";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What information GCN collects, why, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <>
      <PageTitle title="Privacy"><p>We collect only what you send us, and we don’t use advertising or analytics trackers.</p></PageTitle>
      <div className="page">
        <div className="prose border-t border-ink pt-6">
          <h2>If you subscribe</h2>
          <p>We keep your email address, the wording you agreed to, the page you signed up on, and when you signed up, confirmed or unsubscribed. We use it only to send The Mission Dispatch. Every email has an unsubscribe link.</p>
          <h2>If you write to us</h2>
          <p>We keep your name, email address and message so we can reply. Editors can read it.</p>
          <h2>If you follow the path</h2>
          <p>The steps you tick on <Link href="/become-a-missionary/path">From maybe to sent</Link> are saved only in your own browser. They aren’t sent to us. You can clear them at the bottom of that page. Anyone who uses the same browser could see them.</p>
          <h2>Preventing abuse</h2>
          <p>Our forms count attempts from each connection to block spam. We store a scrambled code that changes daily, not your network address, and clear out old codes as new ones come in.</p>
          <h2>Services we use</h2>
          <p>Our database is hosted by Supabase, and our emails are sent by Resend. They handle this information on our behalf. The company hosting the website also processes standard connection details when you visit.</p>
          <h2>Missionaries</h2>
          <p>Private details about the people we write about are kept apart from published material and limited to editors. See our <Link href="/editorial-standards">Editorial Standards</Link>.</p>
          <h2>Your choices</h2>
          <p>To see, correct or delete what we hold about you, <Link href="/contact">contact us</Link>.</p>
        </div>
      </div>
    </>
  );
}
