import type { Metadata } from "next";
import { DispatchBand } from "@/components/signup";
import { OutsideLinks, PageTitle } from "@/components/story";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Give",
  description: "How to check a mission organization before you give, and where to find its accountability records.",
  alternates: { canonical: "/give" },
};

const checks = [
  ["Who receives the money?", "Find the organization’s legal name and make sure it matches the name on the giving page."],
  ["Is this its own giving page?", "Go to the organization’s website yourself rather than following a link in a message."],
  ["Who holds it accountable?", "Look for a named board, recent financial statements, and membership in an accountability body."],
  ["What will your gift pay for?", "Ask whether it goes to a named project or missionary, how much covers overhead, and what happens if the goal is exceeded."],
  ["Is it tax-deductible for you?", "That depends on the organization and the country you live in. Ask the organization directly."],
];

export default function Give() {
  return (
    <>
      <PageTitle title="Give">
        <p>
          In time, this page will list mission organizations and projects we have verified, with links to their own giving
          pages. For now, here is how to check an organization yourself.
        </p>
      </PageTitle>
      <section aria-labelledby="checks" className="page">
        <h2 id="checks" className="front text-[length:var(--text-section)]">Before you give</h2>
        <dl className="mt-4 border-b border-rule">
          {checks.map(([ask, how]) => (
            <div key={ask} className="grid gap-x-12 gap-y-1 border-t border-rule py-5 md:grid-cols-12">
              <dt className="font-serif text-[1.65rem] font-medium leading-tight md:col-span-6">{ask}</dt>
              <dd className="md:col-span-6">{how}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="records" className="page mt-16">
        <h2 id="records" className="front mb-4 text-[length:var(--text-section)]">Where to check</h2>
        <OutsideLinks
          items={[
            { name: "ECFA member search", url: "https://ecfa.org/members", note: "Christian ministries in the United States accredited by the Evangelical Council for Financial Accountability." },
          ]}
        />
      </section>
      <section aria-labelledby="gcn-money" className="page mt-16">
        <div className="grid gap-x-12 gap-y-4 bg-ivory p-7 md:grid-cols-12 md:p-10">
          <h2 id="gcn-money" className="text-[length:var(--text-section)] md:col-span-5">GCN and your money</h2>
          <div className="space-y-3 md:col-span-7">
            <p>GCN doesn’t collect or process donations. Any gift you make goes directly to the organization you choose.</p>
            <p>If GCN is ever paid by an organization it lists, the listing will say so.</p>
          </div>
        </div>
      </section>
      <DispatchBand source="give" />
    </>
  );
}
