import Link from "next/link";
import { collections, type Collection } from "@/lib/admin";
import { type Status, statuses } from "@/lib/labels";
import { getStaff, sessionClient } from "@/lib/supabase";

export default async function Queue() {
  const [staff, db] = await Promise.all([getStaff(), sessionClient()]);
  if (!staff || !db) return null;
  const editor = staff.role !== "contributor";
  const waiting: Status[] = editor ? ["pending_review", "approved"] : ["draft", "pending_review"];
  const groups = await Promise.all(
    Object.entries(collections as Record<string, Collection>)
      .filter(([, collection]) => collection.workflow && (editor || collection.contributors))
      .map(async ([key, collection]) => {
        let query = db.from(collection.table).select(`id, name:${collection.name}, status, updated_at`).in("status", waiting);
        if (!editor) query = query.eq("created_by", staff.id);
        const { data } = await query.order("updated_at", { ascending: false }).limit(50);
        return { key, collection, items: (data ?? []) as unknown as { id: string; name: string; status: Status }[] };
      }),
  );
  const filled = groups.filter((group) => group.items.length > 0);

  return (
    <>
      <h1 className="text-[2.6rem]">{editor ? "Review queue" : "Your work"}</h1>
      <p className="mt-2 max-w-[40rem]">{editor ? "Items waiting for a decision. Approve what is ready, then publish it." : "Your drafts and the items you’ve sent for review."}</p>
      {filled.length === 0 && <p className="mt-8 border-y border-rule py-6">Nothing is waiting.</p>}
      {filled.map(({ key, collection, items }) => (
        <section key={key} className="mt-10">
          <h2 className="text-[1.7rem]">{collection.title}</h2>
          <ul className="mt-2 border-b border-rule">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-x-6 border-t border-rule py-3">
                <Link className="link" href={`/admin/${key}/${item.id}`}>{item.name}</Link>
                <span className="text-soft">{statuses[item.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
