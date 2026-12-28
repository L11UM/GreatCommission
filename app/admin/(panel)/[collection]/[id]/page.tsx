import Link from "next/link";
import { notFound } from "next/navigation";
import { moveItem, recordConsent, savePrivate, saveItem, setReportPhotos, withdrawConsent } from "@/app/admin/actions";
import { ActionButton, AdminForm } from "@/components/admin";
import { type Field, getCollection, movesFor } from "@/lib/admin";
import { formatDate, type Status, statuses } from "@/lib/labels";
import { getStaff, sessionClient } from "@/lib/supabase";
import type { SupabaseClient } from "@supabase/supabase-js";

type Props = { params: Promise<{ collection: string; id: string }> };
type Row = Record<string, unknown>;

export default async function Edit({ params }: Props) {
  const [{ collection: key, id }, staff, db] = await Promise.all([params, getStaff(), sessionClient()]);
  if (!staff || !db) return null;
  const collection = getCollection(key, staff.role);
  const isNew = id === "new";
  if (!collection || (!isNew && !/^[0-9a-f-]{36}$/i.test(id))) notFound();

  const row: Row | null = isNew ? {} : (await db.from(collection.table).select("*").eq("id", id).maybeSingle()).data;
  if (!row) notFound();
  const editor = staff.role !== "contributor";
  const status = row.status as Status | undefined;
  const editable = isNew || editor || (row.created_by === staff.id && (status === "draft" || status === "pending_review"));
  const choices = Object.fromEntries(
    await Promise.all(collection.fields.filter((field) => field.type === "select").map(async (field) => [field.name, await optionsFor(db, field)] as const)),
  );

  return (
    <>
      <p><Link className="link" href={`/admin/${key}`}>{collection.title}</Link></p>
      <h1 className="mt-2 text-[2.4rem]">{isNew ? `New ${collection.one}` : String(row[collection.name])}</h1>

      {!isNew && status && (
        <div className="mt-5 space-y-4 border-y border-ink py-4">
          <p>
            <strong className="font-semibold">{statuses[status]}</strong>
            {status === "published" && typeof row.publish_at === "string" && (Date.parse(row.publish_at) > new Date().getTime() ? `, goes live ${formatDate(row.publish_at)}` : `, live since ${formatDate(row.publish_at)}`)}
            {collection.publicPath && status === "published" && <> <Link className="link ml-3" href={`${collection.publicPath}/${row.slug}`}>View on site</Link></>}
            {collection.previews && status !== "published" && <> <Link className="link ml-3" href={`/admin/preview/${key}/${id}`}>Preview</Link></>}
          </p>
          <div className="flex flex-wrap items-start gap-3">
            {movesFor(status, staff.role).map((move, index) => (
              <ActionButton key={`${status}-${move.to}`} action={moveItem.bind(null, key, id, move.to)} label={move.label} confirm={move.confirm} plain={index > 0} />
            ))}
          </div>
          {status === "pending_review" && editor && <p className="max-w-[42rem] text-[0.95rem] text-soft">Before approving, open each source and check the facts, names and numbers against it.</p>}
        </div>
      )}

      {editable ? (
        <div className="mt-8 max-w-[46rem]">
          <AdminForm action={saveItem.bind(null, key, isNew ? null : id)} button={isNew ? "Save draft" : "Save changes"}>
            {collection.fields.map((field) => <Input key={field.name} field={field} value={row[field.name]} isNew={isNew} options={choices[field.name]} />)}
          </AdminForm>
        </div>
      ) : (
        <p className="mt-8">This item has been approved, so only an editor can change it now.</p>
      )}

      {!isNew && key === "missionaries" && <Safety db={db} id={id} />}
      {!isNew && key === "field-reports" && <ReportPhotos db={db} id={id} />}
      {!isNew && editor && collection.workflow && <History db={db} table={collection.table} id={id} />}
    </>
  );
}

async function optionsFor(db: SupabaseClient, field: Field): Promise<[string, string][]> {
  if (field.options) return field.options;
  if (!field.from) return [];
  let query = db.from(field.from.table).select(`id, label:${field.from.label}`);
  if (field.from.kind) query = query.eq("kind", field.from.kind);
  const { data } = await query.order(field.from.label).limit(1000);
  return ((data ?? []) as unknown as { id: string; label: string }[]).map((item) => [item.id, item.label]);
}

function Input({ field, value, isNew, options = [] }: { field: Field; value: unknown; isNew: boolean; options?: [string, string][] }) {
  const id = `f-${field.name}`;
  const help = field.help ? `${id}-help` : undefined;
  const shared = { id, name: field.name, required: field.required, "aria-describedby": help };
  const textValue = value == null ? "" : String(value);
  const note = field.help && <p id={help} className="mt-1 text-[0.9rem] text-soft">{field.help}</p>;

  if (field.type === "checkbox") {
    // A new missionary starts as "name changed", the safer assumption.
    const checked = isNew ? field.name === "is_pseudonym" : value === true;
    return <div><label className="flex items-center gap-3 font-medium"><input {...shared} type="checkbox" defaultChecked={checked} className="size-5 accent-forest" />{field.label}</label>{note}</div>;
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">{field.label}</label>
      {field.type === "textarea" && <textarea {...shared} rows={3} defaultValue={textValue} className="field" />}
      {field.type === "markdown" && <textarea {...shared} rows={18} defaultValue={textValue} className="field" />}
      {field.type === "select" && (
        <select {...shared} defaultValue={textValue} className="field">
          <option value="">{field.from?.optional ?? "Choose one"}</option>
          {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      )}
      {field.type === "date" && <input {...shared} type="date" defaultValue={textValue} className="field" />}
      {field.type === "datetime" && <input {...shared} type="datetime-local" defaultValue={textValue ? new Date(textValue).toISOString().slice(0, 16) : ""} className="field" />}
      {(field.type === "text" || field.type === "url") && <input {...shared} type={field.type} defaultValue={textValue} className="field" />}
      {note}
    </div>
  );
}

const consentParts = [["covers_name", "Name"], ["covers_photo", "Photos"], ["covers_location", "Location"], ["covers_story", "Story"]] as const;

async function Safety({ db, id }: { db: SupabaseClient; id: string }) {
  const [{ data: secret }, { data: consents }] = await Promise.all([
    db.from("missionary_private").select("*").eq("missionary_id", id).maybeSingle(),
    db.from("missionary_consents").select("*").eq("missionary_id", id).order("created_at", { ascending: false }),
  ]);
  return (
    <>
      <section aria-labelledby="consent" className="mt-14 max-w-[46rem]">
        <h2 id="consent" className="front text-[1.9rem]">Consent</h2>
        <p className="mt-2">Nothing about this person can be published without it. Withdrawing consent takes down whatever it covered.</p>
        <ul className="mt-5">
          {(consents ?? []).map((consent) => (
            <li key={consent.id} className="flex flex-wrap items-start justify-between gap-4 border-t border-rule py-4">
              <div>
                <p className="font-medium">{consentParts.filter(([column]) => consent[column]).map(([, label]) => label).join(", ")}</p>
                <p className="text-soft">{consent.method}, {formatDate(consent.granted_on)}</p>
                {consent.notes && <p>{consent.notes}</p>}
                {consent.revoked_at && <p className="font-semibold">Withdrawn {formatDate(consent.revoked_at)}</p>}
              </div>
              {!consent.revoked_at && <ActionButton plain action={withdrawConsent.bind(null, consent.id)} label="Withdraw consent" confirm="Withdraw this consent? Anything it covers comes off the site now." />}
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-rule pt-5">
          <AdminForm action={recordConsent.bind(null, id)} button="Record consent">
            <fieldset>
              <legend className="mb-2 font-medium">They agreed to us publishing their</legend>
              <div className="flex flex-wrap gap-x-7 gap-y-2">
                {consentParts.map(([name, label]) => <label key={name} className="flex items-center gap-2"><input type="checkbox" name={name} className="size-5 accent-forest" />{label}</label>)}
              </div>
            </fieldset>
            <div><label htmlFor="method" className="mb-1 block font-medium">How they agreed</label><input id="method" name="method" required className="field" placeholder="Signed form, email, recorded call" /></div>
            <div><label htmlFor="granted_on" className="mb-1 block font-medium">Date they agreed</label><input id="granted_on" name="granted_on" type="date" required className="field" /></div>
            <div><label htmlFor="notes" className="mb-1 block font-medium">Conditions or limits</label><textarea id="notes" name="notes" rows={2} className="field" /></div>
          </AdminForm>
        </div>
      </section>
      <section aria-labelledby="private" className="mt-14 max-w-[46rem]">
        <h2 id="private" className="front text-[1.9rem]">Private details</h2>
        <p className="mt-2 mb-5">Only editors and administrators can see this, and it is never sent to the public site. Record only what you need.</p>
        <AdminForm action={savePrivate.bind(null, id)} button="Save private details">
          {([["legal_name", "Real name"], ["precise_location", "Exact location"], ["contact_details", "Contact details"], ["security_notes", "Security notes"]] as const).map(([name, label]) => (
            <div key={name}><label htmlFor={name} className="mb-1 block font-medium">{label}</label><textarea id={name} name={name} rows={name === "security_notes" ? 4 : 2} defaultValue={secret?.[name] ?? ""} autoComplete="off" className="field" /></div>
          ))}
        </AdminForm>
      </section>
    </>
  );
}

async function ReportPhotos({ db, id }: { db: SupabaseClient; id: string }) {
  const [{ data: media }, { data: chosen }] = await Promise.all([
    db.from("media").select("id, alt").order("created_at", { ascending: false }).limit(200),
    db.from("field_report_images").select("media_id").eq("report_id", id),
  ]);
  const picked = new Set((chosen ?? []).map((item) => item.media_id));
  return (
    <section aria-labelledby="photos" className="mt-14">
      <h2 id="photos" className="front text-[1.9rem]">Photo essay</h2>
      {(media ?? []).length === 0 ? (
        <p className="mt-2">Add photos under <Link className="link" href="/admin/images">Images</Link> first, then choose them here.</p>
      ) : (
        <div className="mt-4">
          <AdminForm action={setReportPhotos.bind(null, id)} button="Save photos">
            <ul className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {(media ?? []).map((item) => (
                <li key={item.id}>
                  <label className="block text-[0.9rem]">
                    {/* Drafts must not enter the shared image cache, so this skips the image optimizer. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/media/${item.id}`} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    <span className="mt-1.5 flex items-start gap-2"><input type="checkbox" name="photo" value={item.id} defaultChecked={picked.has(item.id)} className="mt-1 size-4 accent-forest" />{item.alt}</span>
                  </label>
                </li>
              ))}
            </ul>
          </AdminForm>
        </div>
      )}
    </section>
  );
}

async function History({ db, table, id }: { db: SupabaseClient; table: string; id: string }) {
  const { data } = await db.from("status_events").select("id, to_status, created_at").eq("item_table", table).eq("item_id", id).order("id", { ascending: false }).limit(50);
  if (!data?.length) return null;
  return (
    <section aria-labelledby="history" className="mt-14 max-w-[46rem]">
      <h2 id="history" className="front text-[1.9rem]">History</h2>
      <ol className="mt-3">
        {data.map((event) => <li key={event.id} className="flex justify-between border-t border-rule py-2"><span>{statuses[event.to_status as Status]}</span><span className="text-soft">{formatDate(event.created_at)}</span></li>)}
      </ol>
    </section>
  );
}
