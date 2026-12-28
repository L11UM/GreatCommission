import type { Metadata } from "next";
import { Signup } from "@/components/signup";
import { EmptyState, PageTitle } from "@/components/story";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "The Mission Dispatch",
  description: "GCN’s weekly email: missions news, field reports, interviews, prayer needs and opportunities to serve.",
  alternates: { canonical: "/newsletter" },
};

export default function Newsletter() {
  return (
    <>
      <PageTitle title="The Mission Dispatch">
        <p>A weekly email with missions news, field reports, interviews, prayer needs, people groups, mission organizations and opportunities to serve.</p>
      </PageTitle>
      <div className="page">
        <div className="max-w-[40rem]"><Signup source="newsletter" id="email-newsletter" /></div>
        <div className="mt-16">
          <h2 className="front mb-6 text-[length:var(--text-section)]">Past issues</h2>
          <EmptyState title="The first issue hasn’t been sent yet."><p>Every issue will be archived here, so you can read it without subscribing.</p></EmptyState>
        </div>
      </div>
    </>
  );
}
