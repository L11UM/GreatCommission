import { notFound } from "next/navigation";
import { setRole } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin";
import { getStaff, sessionClient } from "@/lib/supabase";

export const metadata = { title: "Team" };

export default async function Team() {
  const [staff, db] = await Promise.all([getStaff(), sessionClient()]);
  if (!staff || !db || staff.role !== "administrator") notFound();
  const { data } = await db.from("profiles").select("id, email, display_name, role").order("created_at");
  return (
    <>
      <h1 className="text-[2.6rem]">Team</h1>
      <p className="mt-2 max-w-[42rem]">Contributors write articles and suggest resources. Editors also approve, publish and handle missionary records. Administrators also manage the team and see subscribers. To add someone, add them in Supabase under Authentication, then Users, and set their role here.</p>
      <ul className="mt-6">
        {(data ?? []).map((person) => (
          <li key={person.id} className="border-t border-rule py-4">
            <p className="font-medium">{person.display_name || person.email}</p>
            <p className="mb-3 text-soft">{person.email}</p>
            <AdminForm action={setRole.bind(null, person.id)} button="Save role" className="flex flex-wrap items-start gap-3">
              <label className="sr-only" htmlFor={`role-${person.id}`}>Role for {person.email}</label>
              <select id={`role-${person.id}`} name="role" defaultValue={person.role ?? ""} className="field max-w-[14rem]">
                <option value="">No access</option><option value="contributor">Contributor</option><option value="editor">Editor</option><option value="administrator">Administrator</option>
              </select>
            </AdminForm>
          </li>
        ))}
      </ul>
    </>
  );
}
