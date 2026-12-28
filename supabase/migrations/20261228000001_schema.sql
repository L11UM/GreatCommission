-- Great Commission Network, Phase 1 schema.
-- Everything is private by default. Access rules are in the next migration.

create type public.app_role as enum ('administrator', 'editor', 'contributor');
create type public.content_status as enum ('draft', 'pending_review', 'approved', 'published', 'archived');
create type public.article_type as enum ('verified_reporting', 'organizational_announcement', 'opinion', 'firsthand_account');
create type public.report_format as enum (
  'testimony', 'ministry_update', 'church_planting_update', 'bible_translation_story',
  'prayer_request', 'interview', 'photo_essay'
);
create type public.category_kind as enum ('news', 'resource');
create type public.subscriber_status as enum ('pending', 'confirmed', 'unsubscribed');

-- One row. Demo content is invisible to the public unless this is switched on,
-- which only the local seed does. A production database stays at the default.
create table public.site_settings (
  id boolean primary key default true check (id),
  demo_content_visible boolean not null default false
);
insert into public.site_settings default values;

-- Staff. A null role means the account has no access to anything.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text not null default '',
  role public.app_role,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  kind public.category_kind not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  sort integer not null default 0,
  unique (kind, slug)
);

create table public.authors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  title text not null default '',
  bio text not null default '',
  created_at timestamptz not null default now()
);

-- Every file here has been re-encoded by the server, which removes location and device metadata.
create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  alt text not null check (length(trim(alt)) > 0),
  caption text not null default '',
  credit text not null check (length(trim(credit)) > 0),
  license text not null check (length(trim(license)) > 0),
  width integer not null,
  height integer not null,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- Public-safe fields only. Anything identifying goes in missionary_private.
create table public.missionaries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  public_name text not null check (length(trim(public_name)) > 0),
  is_pseudonym boolean not null default true,
  region text not null default '',
  summary text not null default '',
  photo_id uuid references public.media (id) on delete set null,
  status public.content_status not null default 'draft',
  is_demo boolean not null default false,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.missionaries is 'Public-safe profile. Never store a real name here when is_pseudonym is true.';

create table public.missionary_private (
  missionary_id uuid primary key references public.missionaries (id) on delete cascade,
  legal_name text not null default '',
  precise_location text not null default '',
  contact_details text not null default '',
  security_notes text not null default '',
  updated_at timestamptz not null default now()
);
comment on table public.missionary_private is 'Restricted. Editors and administrators only. Never select from public code.';

create table public.missionary_consents (
  id uuid primary key default gen_random_uuid(),
  missionary_id uuid not null references public.missionaries (id) on delete cascade,
  covers_name boolean not null default false,
  covers_photo boolean not null default false,
  covers_location boolean not null default false,
  covers_story boolean not null default false,
  method text not null check (length(trim(method)) > 0),
  granted_on date not null,
  notes text not null default '',
  recorded_by uuid references auth.users (id) on delete set null default auth.uid(),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.missionary_consents (missionary_id);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) > 0),
  dek text not null default '',
  body text not null default '',
  type public.article_type not null,
  category_id uuid not null references public.categories (id),
  author_id uuid not null references public.authors (id),
  source_name text not null default '',
  source_url text not null default '' check (source_url = '' or source_url ~ '^https?://'),
  featured boolean not null default false,
  image_id uuid references public.media (id) on delete set null,
  status public.content_status not null default 'draft',
  is_demo boolean not null default false,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    setweight(to_tsvector('english', title), 'A') ||
    setweight(to_tsvector('english', dek), 'B') ||
    setweight(to_tsvector('english', body), 'C')
  ) stored
);
create index on public.articles using gin (search);
create index on public.articles (status, publish_at desc);
create index on public.articles (category_id);

create table public.field_reports (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) > 0),
  dek text not null default '',
  body text not null default '',
  format public.report_format not null,
  missionary_id uuid not null references public.missionaries (id),
  region text not null default '',
  featured boolean not null default false,
  image_id uuid references public.media (id) on delete set null,
  status public.content_status not null default 'draft',
  is_demo boolean not null default false,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    setweight(to_tsvector('english', title), 'A') ||
    setweight(to_tsvector('english', dek), 'B') ||
    setweight(to_tsvector('english', body), 'C')
  ) stored
);
comment on column public.field_reports.region is 'Broad region only, and only with consent. Leave blank to withhold the location.';
create index on public.field_reports using gin (search);
create index on public.field_reports (status, publish_at desc);
create index on public.field_reports (missionary_id);

create table public.field_report_images (
  report_id uuid not null references public.field_reports (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete cascade,
  position integer not null default 0,
  primary key (report_id, media_id)
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  creator text not null check (length(trim(creator)) > 0),
  description text not null default '',
  url text not null check (url ~ '^https?://'),
  category_id uuid not null references public.categories (id),
  link_checked_on date,
  status public.content_status not null default 'draft',
  is_demo boolean not null default false,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    setweight(to_tsvector('english', title), 'A') ||
    setweight(to_tsvector('english', creator), 'B') ||
    setweight(to_tsvector('english', description), 'C')
  ) stored
);
create index on public.resources using gin (search);
create index on public.resources (category_id);

create table public.prayer_focuses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  body text not null default '',
  source_name text not null default '',
  source_url text not null default '' check (source_url = '' or source_url ~ '^https?://'),
  starts_on date not null,
  ends_on date not null,
  status public.content_status not null default 'draft',
  is_demo boolean not null default false,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  publish_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);

-- Consent is part of the record: what the person agreed to, where, and when they confirmed.
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  status public.subscriber_status not null default 'pending',
  consent_text text not null,
  source_page text not null default '',
  confirm_token_hash text,
  confirm_sent_at timestamptz,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  requested_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);

-- Who moved what to which status. Written only by the workflow trigger.
create table public.status_events (
  id bigint generated always as identity primary key,
  item_table text not null,
  item_id uuid not null,
  from_status public.content_status,
  to_status public.content_status not null,
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.status_events (item_table, item_id);

create table public.rate_limits (
  key text primary key,
  hits integer not null default 1,
  window_started_at timestamptz not null default now()
);

insert into public.categories (kind, slug, name, sort) values
  ('news', 'global-missions', 'Global Missions', 1),
  ('news', 'church-planting', 'Church Planting', 2),
  ('news', 'bible-translation', 'Bible Translation', 3),
  ('news', 'persecution-and-religious-freedom', 'Persecution and Religious Freedom', 4),
  ('news', 'mission-organizations', 'Mission Organizations', 5),
  ('news', 'evangelism', 'Evangelism', 6),
  ('news', 'humanitarian-missions', 'Humanitarian Missions', 7),
  ('news', 'missionary-movements', 'Missionary Movements', 8),
  ('news', 'technology-and-missions', 'Technology and Missions', 9),
  ('resource', 'missionary-training', 'Missionary Training', 1),
  ('resource', 'bible-study', 'Bible Study', 2),
  ('resource', 'evangelism', 'Evangelism', 3),
  ('resource', 'apologetics', 'Apologetics', 4),
  ('resource', 'bible-translation', 'Bible Translation', 5),
  ('resource', 'church-planting', 'Church Planting', 6),
  ('resource', 'cross-cultural-ministry', 'Cross-Cultural Ministry', 7),
  ('resource', 'missionary-care', 'Missionary Care', 8),
  ('resource', 'missions-education', 'Missions Education', 9),
  ('resource', 'recommended-books', 'Recommended Books', 10),
  ('resource', 'conferences-and-events', 'Conferences and Events', 11);
