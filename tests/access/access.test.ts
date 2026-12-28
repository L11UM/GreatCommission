import { beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { startBackend, type TestBackend } from "./backend";

let backend: TestBackend;
let anon: SupabaseClient, admin: SupabaseClient, editor: SupabaseClient, contributor: SupabaseClient, stranger: SupabaseClient;
let contributorId: string;
let categoryId: string, resourceCategoryId: string, authorId: string;
let count = 0;

beforeAll(async () => {
  backend = await startBackend();
  anon = backend.anon;
  admin = (await backend.user("admin@example.test", "administrator")).client;
  editor = (await backend.user("editor@example.test", "editor")).client;
  const c = await backend.user("contributor@example.test", "contributor");
  contributor = c.client;
  contributorId = c.id;
  stranger = (await backend.user("stranger@example.test", null)).client;

  const categories = (await backend.service.from("categories").select("id, kind")).data!;
  categoryId = categories.find((c) => c.kind === "news")!.id;
  resourceCategoryId = categories.find((c) => c.kind === "resource")!.id;
  authorId = (await backend.service.from("authors").insert({ name: "Test Author" }).select("id").single()).data!.id;
});

const article = (extra: object = {}) => ({
  slug: `article-${++count}`,
  title: "Test article",
  type: "opinion",
  category_id: categoryId,
  author_id: authorId,
  ...extra,
});

async function make(client: SupabaseClient, table: string, row: object) {
  const { data, error } = await client.from(table).insert(row).select("id, status").single();
  if (error) throw new Error(error.message);
  return data as { id: string; status: string };
}

async function move(client: SupabaseClient, table: string, id: string, ...steps: string[]) {
  for (const status of steps) {
    const { data, error } = await client.from(table).update({ status }).eq("id", id).select("status");
    if (error) throw new Error(error.message);
    if (data.length === 0) throw new Error("not permitted");
  }
}

const publishSteps = ["pending_review", "approved", "published"];

async function visible(client: SupabaseClient, table: string, id: string) {
  const { data } = await client.from(table).select("id").eq("id", id);
  return (data ?? []).length === 1;
}

describe("contributors", () => {
  it("can draft and submit an article", async () => {
    const row = await make(contributor, "articles", article());
    await move(contributor, "articles", row.id, "pending_review");
    const { data } = await contributor.from("articles").select("status, created_by").eq("id", row.id).single();
    expect(data).toEqual({ status: "pending_review", created_by: contributorId });
  });

  it("cannot approve, publish or archive, one step at a time or in one jump", async () => {
    const row = await make(contributor, "articles", article());
    for (const status of ["approved", "published", "archived"]) {
      await expect(move(contributor, "articles", row.id, status)).rejects.toThrow();
    }
    await move(contributor, "articles", row.id, "pending_review");
    for (const status of ["approved", "published"]) {
      await expect(move(contributor, "articles", row.id, status)).rejects.toThrow();
    }
    expect(await visible(anon, "articles", row.id)).toBe(false);
  });

  it("cannot insert something already published", async () => {
    await expect(make(contributor, "articles", article({ status: "published" }))).rejects.toThrow();
  });

  it("cannot edit an article once it is approved, or anyone else's", async () => {
    const own = await make(contributor, "articles", article());
    await move(editor, "articles", own.id, "pending_review", "approved");
    const others = await make(editor, "articles", article());
    for (const id of [own.id, others.id]) {
      const { data } = await contributor.from("articles").update({ title: "Changed" }).eq("id", id).select("id");
      expect(data ?? []).toHaveLength(0);
    }
    expect(await visible(contributor, "articles", others.id)).toBe(false);
  });

  it("cannot forge who wrote or approved an article", async () => {
    const row = await make(contributor, "articles", article({ created_by: null, approved_by: contributorId, approved_at: "2020-01-01" }));
    const { data } = await contributor.from("articles").select("created_by, approved_by, approved_at").eq("id", row.id).single();
    expect(data).toEqual({ created_by: contributorId, approved_by: null, approved_at: null });
  });

  it("cannot raise their own role", async () => {
    const { data } = await contributor.from("profiles").update({ role: "administrator" }).eq("id", contributorId).select("role");
    expect(data ?? []).toHaveLength(0);
    const after = await backend.service.from("profiles").select("role").eq("id", contributorId).single();
    expect(after.data?.role).toBe("contributor");
  });

  it("cannot reach missionary records, messages, subscribers or history", async () => {
    await make(editor, "missionaries", { slug: `m-${++count}`, public_name: "Test" });
    await backend.service.from("contact_messages").insert({ name: "A", email: "a@example.test", topic: "x", message: "y" });
    await backend.service.from("newsletter_subscribers").insert({ email: "s@example.test", consent_text: "x" });
    for (const table of ["missionaries", "missionary_private", "missionary_consents", "contact_messages", "newsletter_subscribers", "status_events"]) {
      expect((await contributor.from(table).select("*")).data ?? [], table).toHaveLength(0);
    }
    await expect(make(contributor, "missionaries", { slug: `m-${++count}`, public_name: "Test" })).rejects.toThrow();
  });
});

describe("the public and accounts without a role", () => {
  it("sees an article only while it is published and its time has come", async () => {
    const row = await make(editor, "articles", article());
    for (const step of ["pending_review", "approved"]) {
      expect(await visible(anon, "articles", row.id)).toBe(false);
      expect(await visible(stranger, "articles", row.id)).toBe(false);
      await move(editor, "articles", row.id, step);
    }
    await editor.from("articles").update({ publish_at: "2999-01-01" }).eq("id", row.id);
    await move(editor, "articles", row.id, "published");
    expect(await visible(anon, "articles", row.id)).toBe(false);
    await editor.from("articles").update({ publish_at: "2020-01-01" }).eq("id", row.id);
    expect(await visible(anon, "articles", row.id)).toBe(true);
    expect(await visible(stranger, "articles", row.id)).toBe(true);
    await move(editor, "articles", row.id, "archived");
    expect(await visible(anon, "articles", row.id)).toBe(false);
  });

  it("cannot read restricted tables", async () => {
    for (const table of ["missionary_private", "missionary_consents", "newsletter_subscribers", "contact_messages", "status_events", "profiles", "site_settings", "rate_limits"]) {
      expect((await anon.from(table).select("*")).data ?? [], table).toHaveLength(0);
    }
    for (const table of ["missionary_private", "missionary_consents", "newsletter_subscribers", "contact_messages", "status_events"]) {
      expect((await stranger.from(table).select("*")).data ?? [], table).toHaveLength(0);
    }
  });

  it("cannot read staff columns on public rows", async () => {
    const row = await make(editor, "articles", article());
    await move(editor, "articles", row.id, ...publishSteps);
    for (const column of ["created_by", "approved_by", "status"]) {
      const { data, error } = await anon.from("articles").select(column).eq("id", row.id);
      expect(error, column).not.toBeNull();
      expect(data).toBeNull();
    }
  });

  it("cannot write anything", async () => {
    for (const client of [anon, stranger]) {
      await expect(make(client, "articles", article())).rejects.toThrow();
      await expect(make(client, "missionary_private", {})).rejects.toThrow();
      expect((await client.from("newsletter_subscribers").insert({ email: "x@example.test", consent_text: "x" })).error).not.toBeNull();
      expect((await client.from("contact_messages").insert({ name: "a", email: "b", topic: "c", message: "d" })).error).not.toBeNull();
      expect((await client.rpc("hit_rate_limit", { p_key: "x", p_max: 1, p_window_seconds: 1 })).error).not.toBeNull();
    }
  });

  it("does not see authors of unpublished work", async () => {
    const hidden = (await backend.service.from("authors").insert({ name: "Hidden Author" }).select("id").single()).data!.id;
    await make(editor, "articles", article({ author_id: hidden }));
    expect(await visible(anon, "authors", hidden)).toBe(false);
  });

  it("never sees demonstration content unless the database allows it", async () => {
    const row = await make(editor, "articles", article({ is_demo: true }));
    await move(editor, "articles", row.id, ...publishSteps);
    expect(await visible(anon, "articles", row.id)).toBe(false);
    await backend.service.from("site_settings").update({ demo_content_visible: true }).eq("id", true);
    expect(await visible(anon, "articles", row.id)).toBe(true);
    await backend.service.from("site_settings").update({ demo_content_visible: false }).eq("id", true);
  });
});

describe("editorial workflow", () => {
  it("does not let editors skip review steps", async () => {
    const row = await make(editor, "articles", article());
    await expect(move(editor, "articles", row.id, "published")).rejects.toThrow(/cannot move/);
    await expect(move(editor, "articles", row.id, "approved")).rejects.toThrow(/cannot move/);
  });

  it("requires a source on verified reporting and announcements", async () => {
    for (const type of ["verified_reporting", "organizational_announcement"]) {
      const row = await make(editor, "articles", article({ type }));
      await expect(move(editor, "articles", row.id, ...publishSteps)).rejects.toThrow(/source/);
      await editor.from("articles").update({ source_name: "Example", source_url: "https://example.org" }).eq("id", row.id);
      await move(editor, "articles", row.id, "published");
    }
  });

  it("records who moved each item", async () => {
    const row = await make(editor, "articles", article());
    await move(editor, "articles", row.id, ...publishSteps);
    const { data } = await editor.from("status_events").select("to_status, changed_by").eq("item_id", row.id).order("id");
    expect(data!.map((e) => e.to_status)).toEqual(["draft", ...publishSteps]);
    expect(data!.every((e) => e.changed_by)).toBe(true);
  });

  it("keeps at least one administrator", async () => {
    const me = (await admin.auth.getUser()).data.user!.id;
    const { error } = await admin.from("profiles").update({ role: "editor" }).eq("id", me);
    expect(error?.message).toMatch(/at least one administrator/);
  });

  it("lets only administrators read subscribers", async () => {
    await backend.service.from("newsletter_subscribers").upsert({ email: "only-admin@example.test", consent_text: "x" });
    expect((await editor.from("newsletter_subscribers").select("*")).data ?? []).toHaveLength(0);
    expect((await admin.from("newsletter_subscribers").select("*")).data!.length).toBeGreaterThan(0);
  });

  it("lets contributors add resources but not publish them", async () => {
    const row = await make(contributor, "resources", { title: "T", creator: "C", url: "https://example.org", category_id: resourceCategoryId });
    await move(contributor, "resources", row.id, "pending_review");
    await expect(move(contributor, "resources", row.id, "approved")).rejects.toThrow();
  });
});

describe("missionary safety", () => {
  const consent = (missionary_id: string, extra: object = {}) => ({
    missionary_id, method: "Signed form", granted_on: "2026-01-01",
    covers_name: true, covers_photo: true, covers_location: true, covers_story: true, ...extra,
  });
  const person = (extra: object = {}) => ({ slug: `person-${++count}`, public_name: "Name changed", is_pseudonym: true, ...extra });
  const report = (missionary_id: string, extra: object = {}) => ({
    slug: `report-${++count}`, title: "Report", format: "ministry_update", missionary_id, ...extra,
  });

  it("starts private and stays private without consent", async () => {
    const m = await make(editor, "missionaries", person());
    expect(m.status).toBe("draft");
    await expect(move(editor, "missionaries", m.id, ...publishSteps)).rejects.toThrow(/Consent does not cover: any recorded consent/);
    expect(await visible(anon, "missionaries", m.id)).toBe(false);
  });

  it("checks consent against what is actually being published", async () => {
    const named = await make(editor, "missionaries", person({ is_pseudonym: false, region: "West Africa" }));
    await editor.from("missionary_consents").insert(consent(named.id, { covers_name: false, covers_location: false }));
    await expect(move(editor, "missionaries", named.id, ...publishSteps)).rejects.toThrow(/their name, their location/);
  });

  it("applies the consent check to the server key too", async () => {
    const { error } = await backend.service.from("missionaries").insert({ ...person(), status: "published" });
    expect(error?.message).toMatch(/Consent/);
  });

  it("does not let a region be added to a live report without consent", async () => {
    const m = await make(editor, "missionaries", person());
    await editor.from("missionary_consents").insert(consent(m.id, { covers_location: false }));
    await move(editor, "missionaries", m.id, ...publishSteps);
    const r = await make(editor, "field_reports", report(m.id));
    await move(editor, "field_reports", r.id, ...publishSteps);
    expect(await visible(anon, "field_reports", r.id)).toBe(true);
    const { error } = await editor.from("field_reports").update({ region: "West Africa" }).eq("id", r.id);
    expect(error?.message).toMatch(/their location/);
  });

  it("takes everything down when consent is withdrawn", async () => {
    const m = await make(editor, "missionaries", person());
    await editor.from("missionary_consents").insert(consent(m.id));
    await move(editor, "missionaries", m.id, ...publishSteps);
    const r = await make(editor, "field_reports", report(m.id));
    await move(editor, "field_reports", r.id, ...publishSteps);
    expect(await visible(anon, "field_reports", r.id)).toBe(true);
    const { error } = await editor.from("missionary_consents").update({ revoked_at: new Date().toISOString() }).eq("missionary_id", m.id);
    expect(error).toBeNull();
    expect(await visible(anon, "field_reports", r.id)).toBe(false);
    expect(await visible(anon, "missionaries", m.id)).toBe(false);
  });

  it("hides a missionary's reports as soon as their profile is archived", async () => {
    const m = await make(editor, "missionaries", person());
    await editor.from("missionary_consents").insert(consent(m.id));
    await move(editor, "missionaries", m.id, ...publishSteps);
    const r = await make(editor, "field_reports", report(m.id));
    await move(editor, "field_reports", r.id, ...publishSteps);
    await move(editor, "missionaries", m.id, "archived");
    expect(await visible(anon, "field_reports", r.id)).toBe(false);
  });

  it("keeps restricted details from the public even when the profile is live", async () => {
    const m = await make(editor, "missionaries", person());
    await editor.from("missionary_consents").insert(consent(m.id));
    expect((await editor.from("missionary_private").insert({ missionary_id: m.id, legal_name: "SECRET-NAME", precise_location: "SECRET-PLACE" })).error).toBeNull();
    await move(editor, "missionaries", m.id, ...publishSteps);
    for (const client of [anon, stranger, contributor]) {
      expect((await client.from("missionary_private").select("*")).data ?? []).toHaveLength(0);
      const joined = await client.from("missionaries").select("id, missionary_private(*)").eq("id", m.id);
      expect(JSON.stringify(joined)).not.toContain("SECRET");
    }
    expect((await editor.from("missionary_private").select("legal_name").eq("missionary_id", m.id).single()).data?.legal_name).toBe("SECRET-NAME");
  });
});

describe("images", () => {
  it("cannot be uploaded directly, by anyone signed in", async () => {
    const file = new Blob(["x"], { type: "image/webp" });
    for (const client of [anon, stranger, contributor, editor, admin]) {
      expect((await client.storage.from("media").upload(`direct-${++count}.webp`, file)).error).not.toBeNull();
    }
  });

  it("can be downloaded by the public only while attached to something live", async () => {
    const path = `file-${++count}.webp`;
    expect((await backend.service.storage.from("media").upload(path, new Blob(["x"], { type: "image/webp" }))).error).toBeNull();
    const media = await backend.service.from("media")
      .insert({ path, alt: "a", credit: "c", license: "l", width: 1, height: 1 }).select("id").single();
    const row = await make(editor, "articles", article({ image_id: media.data!.id }));
    expect((await anon.storage.from("media").download(path)).error).not.toBeNull();
    await move(editor, "articles", row.id, ...publishSteps);
    expect((await anon.storage.from("media").download(path)).error).toBeNull();
    await move(editor, "articles", row.id, "archived");
    expect((await anon.storage.from("media").download(path)).error).not.toBeNull();
  });
});

describe("rate limiting", () => {
  it("allows up to the limit and then refuses", async () => {
    const hit = async () => (await backend.service.rpc("hit_rate_limit", { p_key: "k", p_max: 2, p_window_seconds: 60 })).data;
    expect([await hit(), await hit(), await hit()]).toEqual([true, true, false]);
  });
});
