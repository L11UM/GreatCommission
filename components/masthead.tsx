"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { primaryNav } from "@/lib/labels";

/** The link beside the name leads somewhere useful even before the newsletter opens. */
export function Masthead({ newsletterOpen }: { newsletterOpen: boolean }) {
  const extra = newsletterOpen
    ? { href: "/newsletter", label: "Get The Mission Dispatch by email" }
    : { href: "/pray", label: "Pray for a nation today" };
  const path = usePathname();
  // The menu belongs to the page it was opened on, so following a link closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const isCurrent = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="page pt-5 print:hidden">
      <div className="flex items-end justify-between gap-6 pb-4">
        <Link href="/" className="font-serif text-[clamp(1.85rem,4.1vw,3.4rem)] font-medium leading-[0.92] tracking-[-0.015em] text-forest no-underline">
          Great Commission <span className="inline-block">Network</span>
        </Link>
        <p className="hidden pb-1 text-right text-[0.95rem] leading-snug text-soft lg:block">
          The World of Missions. One Place.
          <br />
          <Link href={extra.href} className="link">{extra.label}</Link>
        </p>
        <button
          type="button"
          className="button button-plain shrink-0 lg:hidden"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpenOn(open ? null : path)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <nav aria-label="Main" id="main-menu" className={`${open ? "block" : "hidden"} border-y border-ink lg:block`}>
        <ul className="grid lg:flex lg:justify-between lg:gap-5">
          {primaryNav.map((item) => (
            <li key={item.href} className="border-t border-rule first:border-t-0 lg:border-0">
              <Link
                href={item.href}
                aria-current={isCurrent(item.href) ? "page" : undefined}
                className="block py-3 font-medium no-underline hover:underline aria-[current=page]:text-forest aria-[current=page]:shadow-[inset_0_-4px_0_var(--color-forest)] lg:py-2.5"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="border-t border-rule lg:hidden">
            <Link href={extra.href} className="block py-3 font-medium text-forest no-underline hover:underline">{extra.label}</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
