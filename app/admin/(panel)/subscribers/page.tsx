import { notFound } from "next/navigation";
import { formatDate } from "@/lib/labels";
import { getStaff, sessionClient } from "@/lib/supabase";

export const metadata = { title: "Subscribers" };
const labels = { pending: "Waiting to confirm", confirmed: "Confirmed", unsubscribed: "Unsubscribed" } as const;

export default async function Subscribers() {
  const [staff, db] = await Promise.all([getStaff(), sessionClient()]);
  if (!staff || !db || staff.role !== "administrator") notFound();
  const count = async (status: string) => (await db.from("newsletter_subscribers").select("id", { count: "exact", head: true }).eq("status", status)).count ?? 0;
  const [confirmed, pending, unsubscribed, { data }] = await Promise.all([
    count("confirmed"), count("pending"), count("unsubscribed"),
    db.from("newsletter_subscribers").select("id, email, status, requested_at, confirmed_at, source_page").order("requested_at", { ascending: false }).limit(200),
  ]);
  return (
    <>
      <h1 className="text-[2.6rem]">Subscribers</h1>
      <p className="mt-2">{confirmed} confirmed, {pending} waiting to confirm, {unsubscribed} unsubscribed. Email only the confirmed ones.</p>
      {!!data?.length && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left">
            <caption className="sr-only">The 200 most recent signups</caption>
            <thead><tr className="border-b border-ink"><th className="py-2 pr-6">Email</th><th className="py-2 pr-6">Status</th><th className="py-2 pr-6">Asked</th><th className="py-2">Signed up on</th></tr></thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-rule"><td className="py-2 pr-6">{item.email}</td><td className="py-2 pr-6">{labels[item.status as keyof typeof labels]}</td><td className="py-2 pr-6">{formatDate(item.requested_at)}</td><td className="py-2">{item.source_page}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
