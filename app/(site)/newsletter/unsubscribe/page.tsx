import type { Metadata } from "next";
import Link from "next/link";
import { leave } from "@/app/actions";
import { FormShell } from "@/components/form-shell";
import { PageTitle } from "@/components/story";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false }, referrer: "no-referrer" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <>
      <PageTitle title="Unsubscribe">
        <p>{token ? "Stop receiving The Mission Dispatch at this address." : "This page needs the link from your email."}</p>
      </PageTitle>
      <div className="page">
        {token ? (
          <FormShell action={leave} button="Unsubscribe" busy="Unsubscribing">
            <input type="hidden" name="token" value={token} />
          </FormShell>
        ) : (
          <p><Link className="link" href="/newsletter">Go to The Mission Dispatch</Link></p>
        )}
      </div>
    </>
  );
}
