import "server-only";
import { articleTypes, reportFormats, type Status } from "./labels";
import type { Role } from "./supabase";

export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "markdown" | "select" | "checkbox" | "date" | "datetime" | "url";
  help?: string;
  required?: boolean;
  options?: [string, string][];
  /** Fill the choices from another table. */
  from?: { table: string; label: string; kind?: "news" | "resource"; optional?: string };
};

export type Collection = {
  table: string;
  title: string;
  one: string;
  /** Column shown in lists. */
  name: string;
  workflow: boolean;
  contributors: boolean;
  slugFrom?: string;
  publicPath?: string;
  previews?: boolean;
  fields: Field[];
};

const slug: Field = { name: "slug", label: "Web address", type: "text", help: "The last part of the page’s address. Leave blank to make one from the title. Changing it later breaks existing links." };
const publishAt: Field = { name: "publish_at", label: "Publication time (UTC)", type: "datetime", help: "Leave blank to publish right away. Set a later time to hold it until then." };
const demo: Field = { name: "is_demo", label: "Demonstration content", type: "checkbox", help: "Labels it as a sample and keeps it off the live site." };
const image: Field = { name: "image_id", label: "Main photo", type: "select", from: { table: "media", label: "alt", optional: "No photo" } };

export const collections = {
  articles: {
    table: "articles", title: "Articles", one: "article", name: "title", workflow: true, contributors: true, slugFrom: "title", publicPath: "/news", previews: true,
    fields: [
      { name: "title", label: "Headline", type: "text", required: true },
      slug,
      { name: "dek", label: "Summary", type: "textarea", help: "One or two sentences under the headline. Also used in search results and shared links." },
      { name: "type", label: "Type", type: "select", required: true, options: Object.entries(articleTypes).map(([key, value]) => [key, value.label]) },
      { name: "category_id", label: "Topic", type: "select", required: true, from: { table: "categories", label: "name", kind: "news" } },
      { name: "author_id", label: "Author", type: "select", required: true, from: { table: "authors", label: "name" } },
      { name: "source_name", label: "Source name", type: "text", help: "Required to publish verified reporting and announcements." },
      { name: "source_url", label: "Source link", type: "url" },
      { name: "body", label: "Article", type: "markdown", help: "Summarize other people’s reporting in your own words. Use ## for a heading, > for a highlighted passage and [words](https://…) for a link." },
      image,
      { name: "featured", label: "Feature this story", type: "checkbox", help: "The newest featured story leads the homepage." },
      publishAt, demo,
    ],
  },
  "field-reports": {
    table: "field_reports", title: "Field reports", one: "field report", name: "title", workflow: true, contributors: false, slugFrom: "title", publicPath: "/field-reports", previews: true,
    fields: [
      { name: "title", label: "Headline", type: "text", required: true },
      slug,
      { name: "missionary_id", label: "Missionary", type: "select", required: true, from: { table: "missionaries", label: "public_name" } },
      { name: "format", label: "Format", type: "select", required: true, options: Object.entries(reportFormats) },
      { name: "region", label: "Region", type: "text", help: "A broad region only, such as West Africa, and only with consent. Leave blank to show “Location withheld”." },
      { name: "dek", label: "Summary", type: "textarea" },
      { name: "body", label: "Report", type: "markdown", help: "Check for names, places, dates and details that could identify someone." },
      image,
      { name: "featured", label: "Feature this report", type: "checkbox" },
      publishAt, demo,
    ],
  },
  missionaries: {
    table: "missionaries", title: "Missionaries", one: "missionary", name: "public_name", workflow: true, contributors: false, slugFrom: "public_name", publicPath: "/missionaries",
    fields: [
      { name: "public_name", label: "Public name", type: "text", required: true, help: "Shown to everyone once published. If the name is changed for safety, enter the changed name here and never the real one." },
      { name: "is_pseudonym", label: "This name has been changed for safety", type: "checkbox" },
      { ...slug, help: "The last part of the page’s address. It must not contain a real name that needs protecting. Leave blank to make one from the public name." },
      { name: "region", label: "Region", type: "text", help: "A broad region only, and only with consent. Leave blank to withhold it." },
      { name: "summary", label: "Public summary", type: "textarea" },
      { name: "photo_id", label: "Photo", type: "select", from: { table: "media", label: "alt", optional: "No photo" } },
      demo,
    ],
  },
  resources: {
    table: "resources", title: "Resources", one: "resource", name: "title", workflow: true, contributors: true,
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "creator", label: "Author or publisher", type: "text", required: true },
      { name: "category_id", label: "Subject", type: "select", required: true, from: { table: "categories", label: "name", kind: "resource" } },
      { name: "description", label: "Description", type: "textarea", help: "In your own words." },
      { name: "url", label: "Link", type: "url", required: true },
      { name: "link_checked_on", label: "Link last checked", type: "date", help: "The day you opened it and it worked." },
      demo,
    ],
  },
  prayer: {
    table: "prayer_focuses", title: "Prayer focus", one: "prayer focus", name: "title", workflow: true, contributors: false,
    fields: [
      { name: "title", label: "Focus", type: "text", required: true },
      { name: "body", label: "Text", type: "markdown" },
      { name: "source_name", label: "Source name", type: "text", help: "Who shared this need, if it came from an organization." },
      { name: "source_url", label: "Source link", type: "url" },
      { name: "starts_on", label: "First day", type: "date", required: true },
      { name: "ends_on", label: "Last day", type: "date", required: true, help: "It leaves the homepage after this day." },
      demo,
    ],
  },
  authors: {
    table: "authors", title: "Authors", one: "author", name: "name", workflow: false, contributors: false,
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "title", label: "Role", type: "text" },
      { name: "bio", label: "Short biography", type: "textarea" },
    ],
  },
  categories: {
    table: "categories", title: "Categories", one: "category", name: "name", workflow: false, contributors: false, slugFrom: "name",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "kind", label: "Used for", type: "select", required: true, options: [["news", "News topics"], ["resource", "Resource subjects"]] },
      slug,
      { name: "sort", label: "Order", type: "text", help: "A number. Lower numbers come first." },
    ],
  },
} satisfies Record<string, Collection>;

export type CollectionKey = keyof typeof collections;

export function getCollection(key: string, role: Role): Collection | null {
  if (!Object.hasOwn(collections, key)) return null;
  const collection: Collection = collections[key as CollectionKey];
  return role === "contributor" && !collection.contributors ? null : collection;
}

type Move = { to: Status; label: string; confirm?: string };

/** The buttons shown for each status. The database enforces the same rules. */
export function movesFor(status: Status, role: Role): Move[] {
  const submit: Move = { to: "pending_review", label: "Submit for review" };
  const back: Move = { to: "draft", label: "Return to draft" };
  if (role === "contributor") return status === "draft" ? [submit] : status === "pending_review" ? [back] : [];
  return {
    draft: [submit],
    pending_review: [{ to: "approved" as const, label: "Approve" }, back],
    approved: [{ to: "published" as const, label: "Publish" }, { to: "pending_review" as const, label: "Return to review" }],
    published: [{ to: "archived" as const, label: "Take down", confirm: "Take this off the site now?" }],
    archived: [back],
  }[status];
}

export const slugify = (value: string) =>
  value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
