import Link from "next/link";
import { primaryNav } from "@/lib/labels";

const about = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/editorial-standards", label: "Editorial Standards" },
  { href: "/privacy", label: "Privacy" },
  { href: "/newsletter", label: "The Mission Dispatch" },
];

export function Footer() {
  return (
    <footer className="page mt-24 pb-12">
      <div className="front grid gap-10 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="font-serif text-3xl font-medium leading-none text-forest">Great Commission Network</p>
          <p className="mt-4 max-w-[34rem] text-soft">
            Great Commission Network exists to connect Christians with the people, stories, organizations, and
            opportunities advancing the Gospel around the world.
          </p>
        </div>
        {[primaryNav.slice(1), about].map((links, index) => (
          <nav key={index} aria-label={index === 0 ? "Sections" : "About GCN"} className="md:col-span-3">
            <ul className="space-y-1.5">
              {links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-block py-0.5 no-underline hover:underline">{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
