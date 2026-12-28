import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOut } from "@/components/admin";
import { collections, type Collection } from "@/lib/admin";
import { getStaff } from "@/lib/supabase";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | GCN admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  const editor = staff.role !== "contributor";
  const links = [
    { href: "/admin", label: "Review queue" },
    ...Object.entries(collections as Record<string, Collection>)
      .filter(([, collection]) => editor || collection.contributors)
      .map(([key, collection]) => ({ href: `/admin/${key}`, label: collection.title })),
    { href: "/admin/images", label: "Images" },
    ...(editor ? [{ href: "/admin/messages", label: "Messages" }] : []),
    ...(staff.role === "administrator" ? [{ href: "/admin/subscribers", label: "Subscribers" }, { href: "/admin/team", label: "Team" }] : []),
  ];

  return (
    <div className="page grid gap-x-12 gap-y-8 py-8 lg:grid-cols-[13rem_1fr]">
      <header className="lg:sticky lg:top-8 lg:self-start">
        <Link href="/" className="font-serif text-[1.6rem] font-medium leading-none text-forest no-underline">GCN admin</Link>
        <nav aria-label="Admin" className="mt-5 border-t border-ink pt-3">
          <ul className="flex flex-wrap gap-x-5 lg:block">
            {links.map((link) => <li key={link.href}><Link href={link.href} className="inline-block py-1 no-underline hover:underline">{link.label}</Link></li>)}
          </ul>
        </nav>
        <div className="mt-5 border-t border-rule pt-3 text-[0.93rem]">
          <p>{staff.name || staff.email}</p>
          <p className="capitalize text-soft">{staff.role}</p>
          <div className="mt-2 flex gap-4"><Link className="link" href="/admin/account">Password</Link><SignOut /></div>
        </div>
      </header>
      <main className="min-w-0">{children}</main>
    </div>
  );
}
