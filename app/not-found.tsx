import Link from "next/link";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { signupOpen } from "@/lib/newsletter";
import { PageTitle } from "@/components/story";

export default function NotFound() {
  return (
    <>
      <Masthead newsletterOpen={signupOpen()} />
      <main>
        <PageTitle title="This page isn’t here">
          <p>It may have moved, or been taken down at someone’s request. Try <Link className="link" href="/news">the news</Link>, <Link className="link" href="/field-reports">field reports</Link> or <Link className="link" href="/">the front page</Link>.</p>
        </PageTitle>
      </main>
      <Footer />
    </>
  );
}
