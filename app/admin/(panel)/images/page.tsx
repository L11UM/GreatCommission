import { uploadImage } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin";
import { getStaff, sessionClient } from "@/lib/supabase";

export const metadata = { title: "Images" };

export default async function Images() {
  const [staff, db] = await Promise.all([getStaff(), sessionClient()]);
  if (!staff || !db) return null;
  const { data } = await db.from("media").select("id, alt, credit, license").order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <h1 className="text-[2.6rem]">Images</h1>
      <p className="mt-2 max-w-[42rem]">Use documentary photos GCN has permission to publish. Location and camera data are removed on upload. Check the picture itself for signs, uniforms and landmarks that could identify a place.</p>
      <div className="mt-8 max-w-[40rem]">
        <AdminForm action={uploadImage} button="Add image">
          <div><label htmlFor="file" className="mb-1 block font-medium">Image, up to 4 MB</label><input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="field" /></div>
          <div><label htmlFor="alt" className="mb-1 block font-medium">Description for people who can’t see it</label><input id="alt" name="alt" required className="field" /></div>
          <div><label htmlFor="caption" className="mb-1 block font-medium">Caption</label><input id="caption" name="caption" className="field" /></div>
          <div><label htmlFor="credit" className="mb-1 block font-medium">Credit</label><input id="credit" name="credit" required className="field" /></div>
          <div><label htmlFor="license" className="mb-1 block font-medium">License or permission</label><input id="license" name="license" required className="field" placeholder="CC BY 4.0, or written permission from the photographer" /></div>
        </AdminForm>
      </div>
      <ul className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">
        {(data ?? []).map((item) => (
          <li key={item.id} className="text-[0.9rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/media/${item.id}`} alt={item.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <p className="mt-1.5">{item.alt}</p>
            <p className="text-soft">{item.credit}. {item.license}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
