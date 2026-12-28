import { notFound } from "next/navigation";
import { markHandled } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin";
import { formatDate } from "@/lib/labels";
import { getStaff, sessionClient } from "@/lib/supabase";

export const metadata = { title: "Messages" };

export default async function Messages() {
  const [staff, db] = await Promise.all([getStaff(), sessionClient()]);
  if (!staff || !db || staff.role === "contributor") notFound();
  const { data } = await db.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <h1 className="text-[2.6rem]">Messages</h1>
      {!data?.length && <p className="mt-6">No messages yet.</p>}
      <ul className="mt-6">
        {(data ?? []).map((item) => (
          <li key={item.id} className="border-t border-rule py-5">
            <p className="font-semibold">{item.topic}</p>
            <p className="text-soft">{item.name}, <a className="link" href={`mailto:${item.email}`}>{item.email}</a>, {formatDate(item.created_at)}{item.handled_at && ", handled"}</p>
            <p className="my-3 max-w-[44rem] whitespace-pre-wrap">{item.message}</p>
            <ActionButton key={String(item.handled_at)} plain action={markHandled.bind(null, item.id, !item.handled_at)} label={item.handled_at ? "Reopen" : "Mark as handled"} />
          </li>
        ))}
      </ul>
    </>
  );
}
