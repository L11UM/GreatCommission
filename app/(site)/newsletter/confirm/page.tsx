import type { Metadata } from "next";
import Link from "next/link";
import { confirm } from "@/app/actions";
import { FormShell } from "@/components/form-shell";
import { PageTitle } from "@/components/story";

export const metadata: Metadata = { title: "Confirm your subscription", robots: { index: false }, referrer: "no-referrer" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <>
      <PageTitle title="Confirm your subscription">
        <p>{token ? "One last step. Confirm that you want The Mission Dispatch sent to you." : "This page needs the link from your email."}</p>
      </PageTitle>
      <div className="page">
        {token ? (
          <FormShell action={confirm} button="Confirm subscription" busy="Confirming">
            <input type="hidden" name="token" value={token} />
          </FormShell>
        ) : (
          <p><Link className="link" href="/newsletter">Go to The Mission Dispatch</Link></p>
        )}
      </div>
    </>
  );
}
