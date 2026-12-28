export const primaryNav = [
  { href: "/", label: "Home" },
  { href: "/news", label: "News" },
  { href: "/field-reports", label: "Field Reports" },
  { href: "/pray", label: "Pray" },
  { href: "/explore", label: "Explore" },
  { href: "/become-a-missionary", label: "Become a Missionary" },
  { href: "/resources", label: "Resources" },
  { href: "/give", label: "Give" },
  { href: "/store", label: "Store" },
] as const;

export const articleTypes = {
  verified_reporting: {
    label: "Verified Reporting",
    meaning: "Checked by an editor against the sources named in the story.",
  },
  organizational_announcement: {
    label: "Organizational Announcement",
    meaning: "Based on what an organization says about its own work. GCN has not verified it independently.",
  },
  opinion: {
    label: "Opinion",
    meaning: "The writer’s own view, not GCN’s.",
  },
  firsthand_account: {
    label: "Firsthand Account",
    meaning: "Told by someone who was there, and published with their consent.",
  },
} as const;
export type ArticleType = keyof typeof articleTypes;

export const reportFormats = {
  testimony: "Testimony",
  ministry_update: "Ministry update",
  church_planting_update: "Church planting update",
  bible_translation_story: "Bible translation story",
  prayer_request: "Prayer request",
  interview: "Interview",
  photo_essay: "Photo essay",
} as const;
export type ReportFormat = keyof typeof reportFormats;

export const statuses = {
  draft: "Draft",
  pending_review: "Pending Review",
  approved: "Approved",
  published: "Published",
  archived: "Archived",
} as const;
export type Status = keyof typeof statuses;

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(value));
