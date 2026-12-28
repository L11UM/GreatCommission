"use client";

import { useState } from "react";

export function Share({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const link = encodeURIComponent(url);
  const words = encodeURIComponent(title);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <div>
      <h2 className="font-sans text-base font-semibold leading-normal tracking-normal">Share</h2>
      <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 md:block md:space-y-1">
        <li><a className="link inline-block py-0.5" rel="noopener" href={`https://x.com/intent/tweet?url=${link}&text=${words}`}>X</a></li>
        <li><a className="link inline-block py-0.5" rel="noopener" href={`https://www.facebook.com/sharer/sharer.php?u=${link}`}>Facebook</a></li>
        <li><a className="link inline-block py-0.5" href={`mailto:?subject=${words}&body=${link}`}>Email</a></li>
        <li><button type="button" className="link py-0.5" onClick={copy}>Copy link</button></li>
      </ul>
      <p role="status" className="text-[0.93rem]">
        {copied === "yes" && "Link copied."}
        {copied === "failed" && "Your browser blocked copying. Use the address bar instead."}
      </p>
    </div>
  );
}
