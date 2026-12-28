import Link from "next/link";
import { subscribe } from "@/app/actions";
import { consentText, signupOpen } from "@/lib/newsletter";
import { FormShell } from "./form-shell";

/** Newsletter signup. When email isn't set up it says so instead of showing a form that can't work. */
export function Signup({ source, id }: { source: string; id: string }) {
  if (!signupOpen()) {
    return <p className="border-l-4 border-ochre py-1 pl-4">Signup isn’t open yet. It will appear here when the first issue is being prepared.</p>;
  }
  return (
    <FormShell action={subscribe} button="Subscribe" busy="Subscribing" inline>
      <input type="hidden" name="source" value={source} />
      <div className="min-w-0 flex-[1_1_15rem]">
        <label htmlFor={id} className="mb-1 block font-medium">Email address</label>
        <input id={id} name="email" type="email" required autoComplete="email" className="field" aria-describedby={`${id}-note`} />
      </div>
      <p id={`${id}-note`} className="order-last w-full text-[0.9rem] text-soft">
        {consentText} <Link href="/privacy" className="link">Privacy</Link>
      </p>
    </FormShell>
  );
}

/** The newsletter's own section, used on pages below the main content. Left out until signup is open. */
export function DispatchBand({ source }: { source: string }) {
  if (!signupOpen()) return null;
  return (
    <section aria-labelledby={`dispatch-${source}`} className="page mt-20">
      <div className="front grid gap-x-12 gap-y-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <h2 id={`dispatch-${source}`} className="text-[clamp(2.4rem,4.4vw,3.9rem)] text-forest">The Mission Dispatch</h2>
          <p className="mt-3 max-w-[32rem]">
            A weekly email with missions news, field reports, interviews, prayer needs and opportunities to serve.
          </p>
        </div>
        <div className="md:col-span-6 md:pt-2"><Signup source={source} id={`email-${source}`} /></div>
      </div>
    </section>
  );
}
