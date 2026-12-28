"use client";

import { PageTitle } from "@/components/story";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <PageTitle title="This page couldn’t load">
      <p>The rest of the site may still work. <button type="button" className="link" onClick={reset}>Try this page again</button></p>
    </PageTitle>
  );
}
