import Link from "next/link";
import { notFound } from "next/navigation";
import { getCollection } from "@/lib/admin";
import { formatDate, type Status, statuses } from "@/lib/labels";
import { getStaff, sessionClient } from "@/lib/supabase";

type Props = { params: Promise<{ collection: string }>; searchParams: Promise<{ status?: string; page?: string }> };
const size = 50;

export default async function List({ params, searchParams }: Props) {
  const [{ collection: key }, search, staff, db] = await Promise.all([params, searchParams, getStaff(), sessionClient()]);
  if (!staff || !db) return null;
  const collection = getCollection(key, staff.role);
  if (!collection) notFound();
  const status = search.status && Object.hasOwn(statuses, search.status) ? (search.status as Status) : undefined;
  const page = Math.max(Number.parseInt(search.page ?? "", 10) || 1, 1);

  let query = db.from(collection.table).select(collection.workflow ? `id, name:${collection.name}, status, updated_at, is_demo` : `id, name:${collection.name}`);
  if (status && collection.workflow) query = query.eq("status", status);
  if (staff.role === "contributor") query = query.eq("created_by", staff.id);
  const { data } = await query.order(collection.workflow ? "updated_at" : collection.name, { ascending: !collection.workflow }).range((page - 1) * size, page * size);
  const rows = (data ?? []) as unknown as { id: string; name: string; status?: Status; updated_at?: string; is_demo?: boolean }[];
  const link = (target: number) => `/admin/${key}?${new URLSearchParams({ ...(status && { status }), page: String(target) })}`;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[2.6rem]">{collection.title}</h1>
        <Link href={`/admin/${key}/new`} className="button">New {collection.one}</Link>
      </div>
      {collection.workflow && (
        <nav aria-label="Filter by status" className="mt-5 border-y border-ink py-2">
          <ul className="flex flex-wrap gap-x-5">
            <li><Link href={`/admin/${key}`} aria-current={!status ? "page" : undefined} className="inline-block py-1 no-underline hover:underline aria-[current=page]:font-semibold">All</Link></li>
            {Object.entries(statuses).map(([value, label]) => (
              <li key={value}><Link href={`/admin/${key}?status=${value}`} aria-current={status === value ? "page" : undefined} className="inline-block py-1 no-underline hover:underline aria-[current=page]:font-semibold">{label}</Link></li>
            ))}
          </ul>
        </nav>
      )}
      {rows.length === 0 ? (
        <p className="mt-8">Nothing here yet.</p>
      ) : (
        <ul className="mt-6 border-b border-rule">
          {rows.slice(0, size).map((row) => (
            <li key={row.id} className="flex flex-wrap justify-between gap-x-6 border-t border-rule py-3">
              <Link className="link" href={`/admin/${key}/${row.id}`}>{row.name}</Link>
              {row.status && <span className="text-soft">{row.is_demo && "Demonstration, "}{statuses[row.status]}{row.updated_at && `, changed ${formatDate(row.updated_at)}`}</span>}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex justify-between">
        {page > 1 ? <Link className="link" href={link(page - 1)}>Previous</Link> : <span />}
        {rows.length > size && <Link className="link" href={link(page + 1)}>Next</Link>}
      </div>
    </>
  );
}
