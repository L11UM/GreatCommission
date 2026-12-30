import type { Metadata } from "next";
import { sendMessage } from "@/app/actions";
import { FormShell } from "@/components/form-shell";
import { PageTitle } from "@/components/story";
import { supabaseEnv } from "@/lib/env";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Contact",
  description: "Send GCN a news tip, a correction, a resource suggestion or a takedown request.",
  alternates: { canonical: "/contact" },
};

const topics = ["A news tip or correction", "Sharing a field report", "A resource suggestion", "What missionaries need", "Permission or takedown request", "Something else"];

export default function Contact() {
  return (
    <>
      <PageTitle title="Contact" />
      <div className="page grid gap-x-12 gap-y-10 md:grid-cols-12">
        <div className="border-t border-ink pt-5 md:col-span-4">
          <h2 className="text-[1.7rem]">Keep people safe</h2>
          <p className="mt-3">
            Don’t use this form to send the names or locations of people serving in sensitive places. Tell us that you have
            something to share, and we’ll arrange a safer way to talk.
          </p>
        </div>
        <div className="border-t border-ink pt-5 md:col-span-8">
          {supabaseEnv()?.secretKey ? (
            <FormShell action={sendMessage} button="Send message" busy="Sending" className="max-w-[40rem]">
              <div><label htmlFor="name" className="mb-1 block font-medium">Your name</label><input id="name" name="name" required maxLength={120} autoComplete="name" className="field" /></div>
              <div><label htmlFor="email" className="mb-1 block font-medium">Email address</label><input id="email" name="email" type="email" required maxLength={254} autoComplete="email" className="field" /></div>
              <div>
                <label htmlFor="topic" className="mb-1 block font-medium">What is it about?</label>
                <select id="topic" name="topic" required className="field">{topics.map((topic) => <option key={topic}>{topic}</option>)}</select>
              </div>
              <div><label htmlFor="message" className="mb-1 block font-medium">Message</label><textarea id="message" name="message" required maxLength={5000} rows={8} className="field" /></div>
            </FormShell>
          ) : (
            <p className="border-l-4 border-ochre py-1 pl-4">The contact form isn’t connected yet, so messages can’t be sent from here.</p>
          )}
        </div>
      </div>
    </>
  );
}
