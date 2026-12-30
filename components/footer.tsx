import Link from "next/link";
import { primaryNav } from "@/lib/labels";

const use = [
  { href: "/pray", label: "Pray for the nations" },
  { href: "/bible-in-any-language", label: "The Bible in any language" },
  { href: "/become-a-missionary/path", label: "From maybe to sent" },
  { href: "/care-team", label: "Build a care team" },
  { href: "/for-churches", label: "For churches" },
  { href: "/good-news", label: "The good news" },
];

const about = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/editorial-standards", label: "Editorial Standards" },
  { href: "/privacy", label: "Privacy" },
  { href: "/newsletter", label: "The Mission Dispatch" },
];

export function Footer() {
  return (
    <footer className="page mt-24 pb-12 print:hidden">
      <div className="front grid gap-10 md:grid-cols-3 lg:grid-cols-[1.7fr_1fr_1.1fr_1fr]">
        <div className="md:col-span-3 lg:col-span-1">
          <p className="font-serif text-3xl font-medium leading-none text-forest">Great Commission Network</p>
          <p className="mt-4 max-w-[34rem] text-soft">
            Great Commission Network exists to connect Christians with the people, stories, organizations, and
            opportunities advancing the Gospel around the world.
          </p>
        </div>
        {[
          { name: "Sections", links: primaryNav.slice(1).filter((item) => item.href !== "/pray") },
          { name: "Things to use", links: use },
          { name: "About GCN", links: about },
        ].map(({ name, links }) => (
          <nav key={name} aria-label={name}>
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
