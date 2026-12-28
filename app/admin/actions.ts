"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { type Collection, getCollection, slugify } from "@/lib/admin";
import { type FormState, text } from "@/lib/forms";
import { cleanImage, maxUploadBytes } from "@/lib/images";
import { type Status, statuses } from "@/lib/labels";
import { getStaff, type Role, serviceClient, sessionClient } from "@/lib/supabase";

const fail = (message: string): FormState => ({ ok: false, message });

/** Every action starts here. The database checks the same person's rights again on each write. */
async function authorize(...allowed: Role[]) {
  const [staff, db] = await Promise.all([getStaff(), sessionClient()]);
  if (!staff || !db) redirect("/admin/login");
  if (allowed.length > 0 && !allowed.includes(staff.role)) throw new Error("You don’t have access to do that.");
  return { staff, db };
}

const refreshSite = () => revalidatePath("/", "layout");

function explain(error: { code?: string; message: string }): string {
  if (error.code === "P0001") return error.message;
  if (error.code === "23505") return "That web address is already in use. Choose another.";
  if (error.code === "23503") return "One of the linked items no longer exists. Reload the page and choose again.";
  if (error.code === "23514" || error.code === "23502") return "A field is missing or not in the right form. Links must start with https://, and an end date can’t come before its start.";
  if (error.code === "42501") return "You don’t have access to do that.";
  console.error("Admin write failed:", error.code, error.message);
  return "That could not be saved. Reload the page and try again.";
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const db = await sessionClient();
  if (!db) return fail("The database isn’t connected yet.");
  const { data, error } = await db.auth.signInWithPassword({ email: text(form, "email", 254), password: String(form.get("password") ?? "") });
  if (error) return fail("That email and password don’t match an account.");
  const { data: profile } = await db.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile?.role) {
    await db.auth.signOut();
    return fail("This account hasn’t been given a role yet. Ask an administrator.");
  }
  redirect("/admin");
}

export async function signOut() {
  const db = await sessionClient();
  await db?.auth.signOut();
  redirect("/admin/login");
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const { db } = await authorize();
  const password = String(form.get("password") ?? "");
  if (password.length < 12) return fail("Use at least 12 characters.");
  if (password !== form.get("again")) return fail("The two passwords don’t match.");
  const { error } = await db.auth.updateUser({ password });
  return error ? fail("The password could not be changed. Sign out, sign in and try again.") : { ok: true, message: "Password changed." };
}

function readFields(collection: Collection, form: FormData) {
  const row: Record<string, unknown> = {};
  for (const field of collection.fields) {
    const value = text(form, field.name, 100_000);
    if (field.type === "checkbox") row[field.name] = form.get(field.name) === "on";
    else if (field.type === "date") row[field.name] = value || null;
    else if (field.type === "datetime") row[field.name] = value ? `${value}:00Z` : null;
    else if (field.type === "select") row[field.name] = value || null;
    else if (field.name === "sort") row.sort = Number.parseInt(value, 10) || 0;
    else if (field.name === "slug") row.slug = slugify(value || text(form, collection.slugFrom ?? "title"));
    else row[field.name] = value;
  }
  return row;
}

export async function saveItem(key: string, id: string | null, _: FormState, form: FormData): Promise<FormState> {
  const { staff, db } = await authorize();
  const collection = getCollection(key, staff.role);
  if (!collection) return fail("You don’t have access to do that.");
  const missing = collection.fields.find((field) => field.required && !text(form, field.name));
  if (missing) return fail(`Fill in “${missing.label}”.`);
  const row = readFields(collection, form);
  if ("slug" in row && !row.slug) return fail("Enter a web address using letters or numbers.");

  const query = id ? db.from(collection.table).update(row).eq("id", id) : db.from(collection.table).insert(row);
  const { data, error } = await query.select("id").maybeSingle();
  if (error) return fail(explain(error));
  if (!data) return fail("You can’t edit this item in its current status.");
  refreshSite();
  if (!id) redirect(`/admin/${key}/${data.id}`);
  return { ok: true, message: "Saved." };
}

export async function moveItem(key: string, id: string, to: Status): Promise<FormState> {
  const { staff, db } = await authorize();
  const collection = getCollection(key, staff.role);
  if (!collection?.workflow || !Object.hasOwn(statuses, to)) return fail("You don’t have access to do that.");
  const { data, error } = await db.from(collection.table).update({ status: to }).eq("id", id).select("id").maybeSingle();
  if (error) return fail(explain(error));
  if (!data) return fail("You can’t change this item’s status.");
  refreshSite();
  return { ok: true, message: `Status changed to ${statuses[to]}.` };
}

export async function uploadImage(_: FormState, form: FormData): Promise<FormState> {
  const { staff } = await authorize();
  const service = serviceClient();
  if (!service) return fail("Uploads need the Supabase secret key, which isn’t set.");
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("Choose an image.");
  if (file.size > maxUploadBytes) return fail("The image must be 4 MB or smaller.");
  const details = { alt: text(form, "alt", 500), caption: text(form, "caption", 1000), credit: text(form, "credit", 200), license: text(form, "license", 300) };
  if (!details.alt || !details.credit || !details.license) return fail("Add a description, a credit and the license or permission.");

  let image;
  try {
    image = await cleanImage(Buffer.from(await file.arrayBuffer()));
  } catch {
    return fail("That file could not be read as an image. Use a JPEG, PNG or WebP file.");
  }
  const path = `${randomUUID()}.webp`;
  const stored = await service.storage.from("media").upload(path, image.data, { contentType: "image/webp" });
  if (stored.error) return fail("The image could not be stored. Try again.");
  const { error } = await service.from("media").insert({ ...details, path, width: image.width, height: image.height, created_by: staff.id });
  if (error) {
    await service.storage.from("media").remove([path]);
    return fail(explain(error));
  }
  revalidatePath("/admin/images");
  return { ok: true, message: "Image added. Its location and camera data were removed." };
}

export async function savePrivate(missionaryId: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await authorize("administrator", "editor");
  const { error } = await db.from("missionary_private").upsert({
    missionary_id: missionaryId,
    legal_name: text(form, "legal_name", 300),
    precise_location: text(form, "precise_location", 1000),
    contact_details: text(form, "contact_details", 2000),
    security_notes: text(form, "security_notes", 5000),
    updated_at: new Date().toISOString(),
  });
  return error ? fail(explain(error)) : { ok: true, message: "Private details saved." };
}

export async function recordConsent(missionaryId: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await authorize("administrator", "editor");
  const covers = { covers_name: form.has("covers_name"), covers_photo: form.has("covers_photo"), covers_location: form.has("covers_location"), covers_story: form.has("covers_story") };
  const method = text(form, "method", 500);
  const granted_on = text(form, "granted_on", 10);
  if (!Object.values(covers).some(Boolean)) return fail("Tick at least one thing they agreed to.");
  if (!method || !granted_on) return fail("Say how and when they agreed.");
  const { error } = await db.from("missionary_consents").insert({ missionary_id: missionaryId, ...covers, method, granted_on, notes: text(form, "notes", 2000) });
  if (error) return fail(explain(error));
  revalidatePath(`/admin/missionaries/${missionaryId}`);
  return { ok: true, message: "Consent recorded." };
}

export async function withdrawConsent(consentId: string): Promise<FormState> {
  const { db } = await authorize("administrator", "editor");
  const { data, error } = await db.from("missionary_consents").update({ revoked_at: new Date().toISOString() }).eq("id", consentId).is("revoked_at", null).select("id");
  if (error) return fail(explain(error));
  if (data.length === 0) return fail("This consent was already withdrawn.");
  refreshSite();
  return { ok: true, message: "Consent withdrawn. Anything it covered has been taken down." };
}

export async function setReportPhotos(reportId: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await authorize("administrator", "editor");
  const chosen = form.getAll("photo").map(String);
  const cleared = await db.from("field_report_images").delete().eq("report_id", reportId).select("media_id, position");
  if (cleared.error) return fail(explain(cleared.error));
  if (chosen.length > 0) {
    const { error } = await db.from("field_report_images").insert(chosen.map((media_id, position) => ({ report_id: reportId, media_id, position })));
    if (error) {
      // Put the previous set back rather than leaving the report without its photos.
      if (cleared.data.length > 0) await db.from("field_report_images").insert(cleared.data.map((row) => ({ ...row, report_id: reportId })));
      return fail(explain(error));
    }
  }
  refreshSite();
  return { ok: true, message: "Photos saved." };
}

export async function markHandled(id: string, handled: boolean): Promise<FormState> {
  const { db } = await authorize("administrator", "editor");
  const { error } = await db.from("contact_messages").update({ handled_at: handled ? new Date().toISOString() : null }).eq("id", id);
  if (error) return fail(explain(error));
  revalidatePath("/admin/messages");
  return { ok: true, message: handled ? "Marked as handled." : "Reopened." };
}

export async function setRole(profileId: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await authorize("administrator");
  const role = text(form, "role", 20);
  if (!["administrator", "editor", "contributor", ""].includes(role)) return fail("Choose a role from the list.");
  const { error } = await db.from("profiles").update({ role: role || null }).eq("id", profileId);
  if (error) return fail(explain(error));
  revalidatePath("/admin/team");
  return { ok: true, message: "Role changed." };
}
