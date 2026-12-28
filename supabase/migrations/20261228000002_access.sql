-- Access rules and publishing workflow.
-- These run in the database, so they hold for the website, the admin and direct API calls alike.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create function private.staff_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid())
$$;

create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.staff_role() is not null, false)
$$;

create function private.is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.staff_role() in ('administrator', 'editor'), false)
$$;

create function private.is_administrator() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.staff_role() = 'administrator', false)
$$;

-- Published, past its publication time, and not hidden demo content.
create function private.is_live(status public.content_status, publish_at timestamptz, is_demo boolean)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(
    $1 = 'published' and $2 <= now()
      and (not $3 or (select demo_content_visible from public.site_settings)),
    false)
$$;

create function private.missionary_is_live(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.missionaries m
    where m.id = target and private.is_live(m.status, m.publish_at, m.is_demo))
$$;

create function private.author_is_live(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.articles a
    where a.author_id = target and private.is_live(a.status, a.publish_at, a.is_demo))
$$;

create function private.report_is_live(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.field_reports r
    where r.id = target and private.is_live(r.status, r.publish_at, r.is_demo)
      and private.missionary_is_live(r.missionary_id))
$$;

create function private.media_is_live(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.articles a
                 where a.image_id = target and private.is_live(a.status, a.publish_at, a.is_demo))
      or exists (select 1 from public.field_reports r
                 where r.image_id = target and private.report_is_live(r.id))
      or exists (select 1 from public.field_report_images i
                 where i.media_id = target and private.report_is_live(i.report_id))
      or exists (select 1 from public.missionaries m
                 where m.photo_id = target and private.is_live(m.status, m.publish_at, m.is_demo))
$$;

create function private.media_path_is_live(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.media m where m.path = object_name and private.media_is_live(m.id))
$$;

-- ---------------------------------------------------------------------------
-- Consent
-- ---------------------------------------------------------------------------

-- Returns what is missing, or null when consent covers everything being published.
create function private.missing_consent(
  target uuid, needs_name boolean, needs_photo boolean, needs_location boolean, needs_story boolean
) returns text language plpgsql stable security definer set search_path = '' as $$
declare
  c record;
  missing text[] := '{}';
begin
  select count(*) as total,
         coalesce(bool_or(covers_name), false) as name,
         coalesce(bool_or(covers_photo), false) as photo,
         coalesce(bool_or(covers_location), false) as location,
         coalesce(bool_or(covers_story), false) as story
    into c
    from public.missionary_consents
   where missionary_id = target and revoked_at is null;

  if c.total = 0 then return 'any recorded consent'; end if;
  if needs_name and not c.name then missing := array_append(missing, 'their name'); end if;
  if needs_photo and not c.photo then missing := array_append(missing, 'photos'); end if;
  if needs_location and not c.location then missing := array_append(missing, 'their location'); end if;
  if needs_story and not c.story then missing := array_append(missing, 'their story'); end if;
  return nullif(array_to_string(missing, ', '), '');
end $$;

create function private.missionary_consent_gap(m public.missionaries) returns text
language sql stable security definer set search_path = '' as $$
  select private.missing_consent(m.id, not m.is_pseudonym, m.photo_id is not null, trim(m.region) <> '', false)
$$;

create function private.report_consent_gap(r public.field_reports) returns text
language sql stable security definer set search_path = '' as $$
  select private.missing_consent(
    r.missionary_id, false,
    r.image_id is not null or exists (select 1 from public.field_report_images i where i.report_id = r.id),
    trim(r.region) <> '', true)
$$;

-- ---------------------------------------------------------------------------
-- Workflow: draft -> pending_review -> approved -> published -> archived
-- ---------------------------------------------------------------------------

-- True for the service key and for direct database access, false for anyone signed in.
create function private.is_internal() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', 'service_role') = 'service_role'
$$;

create function private.guard_workflow() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  staff public.app_role := private.staff_role();
  internal boolean := private.is_internal();
  previous public.content_status;
  gap text;
begin
  new.updated_at := now();

  if tg_op = 'INSERT' then
    if not internal then
      if new.status not in ('draft', 'pending_review') then
        raise exception 'New items start as a draft or go to review.';
      end if;
      new.created_by := auth.uid();
      new.approved_by := null;
      new.approved_at := null;
    end if;
  else
    previous := old.status;
    if not internal then
      new.id := old.id;
      new.created_by := old.created_by;
      new.created_at := old.created_at;
      new.approved_by := old.approved_by;
      new.approved_at := old.approved_at;

      if new.status is distinct from old.status then
        if staff = 'contributor' then
          if (old.status, new.status) not in (('draft', 'pending_review'), ('pending_review', 'draft')) then
            raise exception 'Only editors and administrators can approve or publish.';
          end if;
        elsif (old.status, new.status) not in (
          ('draft', 'pending_review'),
          ('pending_review', 'draft'), ('pending_review', 'approved'),
          ('approved', 'pending_review'), ('approved', 'published'),
          ('published', 'archived'),
          ('archived', 'draft')
        ) then
          raise exception 'An item cannot move from % to %.', replace(old.status::text, '_', ' '), replace(new.status::text, '_', ' ');
        end if;
      end if;
    end if;
  end if;

  if new.status is distinct from previous then
    if new.status = 'approved' then
      new.approved_by := coalesce(auth.uid(), new.approved_by);
      new.approved_at := now();
    elsif new.status = 'published' then
      new.publish_at := coalesce(new.publish_at, now());
    end if;
  end if;

  if new.status = 'published' then
    new.publish_at := coalesce(new.publish_at, now());

    -- Consent applies to everyone, the service key included.
    if tg_table_name = 'missionaries' then
      gap := private.missionary_consent_gap(new);
    elsif tg_table_name = 'field_reports' then
      gap := private.report_consent_gap(new);
      if gap is null and not exists (
        select 1 from public.missionaries m where m.id = new.missionary_id and m.status = 'published'
      ) then
        raise exception 'Publish the missionary profile before publishing their report.';
      end if;
    elsif tg_table_name = 'articles' then
      if new.type in ('verified_reporting', 'organizational_announcement')
         and (trim(new.source_url) = '' or trim(new.source_name) = '') then
        raise exception 'Verified reporting and announcements need a source name and link before publishing.';
      end if;
    end if;
    if gap is not null then
      raise exception 'Consent does not cover: %.', gap;
    end if;
  end if;

  return new;
end $$;

create function private.log_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.status_events (item_table, item_id, to_status, changed_by)
    values (tg_table_name, new.id, new.status, auth.uid());
  elsif new.status is distinct from old.status then
    insert into public.status_events (item_table, item_id, from_status, to_status, changed_by)
    values (tg_table_name, new.id, old.status, new.status, auth.uid());
  end if;
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['articles', 'field_reports', 'missionaries', 'resources', 'prayer_focuses'] loop
    execute format('create trigger guard_workflow before insert or update on public.%I for each row execute function private.guard_workflow()', t);
    execute format('create trigger log_status after insert or update on public.%I for each row execute function private.log_status()', t);
  end loop;
end $$;

-- Withdrawing consent takes the affected pages down in the same transaction.
create function private.enforce_consent_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare target uuid := coalesce(new.missionary_id, old.missionary_id);
begin
  update public.field_reports r set status = 'archived'
   where r.missionary_id = target and r.status = 'published' and private.report_consent_gap(r) is not null;
  update public.missionaries m set status = 'archived'
   where m.id = target and m.status = 'published' and private.missionary_consent_gap(m) is not null;
  return null;
end $$;
create trigger enforce_consent_change after update or delete on public.missionary_consents
  for each row execute function private.enforce_consent_change();

-- Photos added to a report that is already public need consent too.
create function private.guard_report_image() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r public.field_reports;
begin
  select * into r from public.field_reports where id = new.report_id;
  if r.status = 'published' and private.missing_consent(r.missionary_id, false, true, false, false) is not null then
    raise exception 'Consent does not cover: photos.';
  end if;
  return new;
end $$;
create trigger guard_report_image before insert or update on public.field_report_images
  for each row execute function private.guard_report_image();

-- ---------------------------------------------------------------------------
-- Accounts
-- ---------------------------------------------------------------------------

-- New accounts get a profile with no role, so signing up never grants access.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, ''), '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.keep_one_administrator() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'administrator' and new.role is distinct from 'administrator'
     and not exists (select 1 from public.profiles where role = 'administrator' and id <> old.id) then
    raise exception 'There must be at least one administrator.';
  end if;
  return new;
end $$;
create trigger keep_one_administrator before update on public.profiles
  for each row execute function private.keep_one_administrator();

-- ---------------------------------------------------------------------------
-- Rate limiting for public forms. Only the server can call it.
-- ---------------------------------------------------------------------------

create function public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare current_hits integer;
begin
  delete from public.rate_limits where window_started_at < now() - interval '1 day';
  insert into public.rate_limits as r (key) values (p_key)
  on conflict (key) do update set
    hits = case when r.window_started_at < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
    window_started_at = case when r.window_started_at < now() - make_interval(secs => p_window_seconds) then now() else r.window_started_at end
  returning hits into current_hits;
  return current_hits <= p_max;
end $$;

-- ---------------------------------------------------------------------------
-- Privileges. Start from nothing, then grant only what each role uses.
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
grant all on all tables in schema public to service_role;
grant usage on all sequences in schema public to service_role;

grant execute on function
  private.staff_role(), private.is_staff(), private.is_editor(), private.is_administrator(),
  private.is_live(public.content_status, timestamptz, boolean),
  private.missionary_is_live(uuid), private.author_is_live(uuid), private.report_is_live(uuid),
  private.media_is_live(uuid), private.media_path_is_live(text)
to anon, authenticated, service_role;

-- The public sees named columns only. Staff identifiers and review data are not among them.
grant select on public.categories to anon;
grant select (id, name, title, bio) on public.authors to anon;
grant select (id, path, alt, caption, credit, license, width, height) on public.media to anon;
grant select (id, slug, public_name, is_pseudonym, region, summary, photo_id, is_demo, publish_at, updated_at)
  on public.missionaries to anon;
grant select (id, slug, title, dek, body, type, category_id, author_id, source_name, source_url, featured, image_id, is_demo, publish_at, updated_at, search)
  on public.articles to anon;
grant select (id, slug, title, dek, body, format, missionary_id, region, featured, image_id, is_demo, publish_at, updated_at, search)
  on public.field_reports to anon;
grant select on public.field_report_images to anon;
grant select (id, title, creator, description, url, category_id, link_checked_on, is_demo, publish_at, updated_at, search)
  on public.resources to anon;
grant select (id, title, body, source_name, source_url, starts_on, ends_on, is_demo, publish_at, updated_at)
  on public.prayer_focuses to anon;

grant select on public.categories, public.authors, public.media, public.missionaries, public.missionary_private,
  public.missionary_consents, public.articles, public.field_reports, public.field_report_images, public.resources,
  public.prayer_focuses, public.profiles, public.status_events, public.contact_messages,
  public.newsletter_subscribers to authenticated;
grant insert, update on public.categories, public.authors, public.missionaries, public.missionary_private,
  public.articles, public.field_reports, public.field_report_images, public.resources, public.prayer_focuses to authenticated;
grant insert on public.missionary_consents to authenticated;
grant update (revoked_at) on public.missionary_consents to authenticated;
grant delete on public.field_report_images to authenticated;
grant update (alt, caption, credit, license) on public.media to authenticated;
grant update (handled_at) on public.contact_messages to authenticated;
grant update (role, display_name) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Public reading
create policy "anyone reads categories" on public.categories for select to anon, authenticated using (true);
create policy "anyone reads live articles" on public.articles for select to anon, authenticated
  using (private.is_live(status, publish_at, is_demo));
create policy "anyone reads live resources" on public.resources for select to anon, authenticated
  using (private.is_live(status, publish_at, is_demo));
create policy "anyone reads the current prayer focus" on public.prayer_focuses for select to anon, authenticated
  using (private.is_live(status, publish_at, is_demo));
create policy "anyone reads live missionaries" on public.missionaries for select to anon, authenticated
  using (private.is_live(status, publish_at, is_demo));
create policy "anyone reads live field reports" on public.field_reports for select to anon, authenticated
  using (private.is_live(status, publish_at, is_demo) and private.missionary_is_live(missionary_id));
create policy "anyone reads live report images" on public.field_report_images for select to anon, authenticated
  using (private.report_is_live(report_id));
create policy "anyone reads live authors" on public.authors for select to anon, authenticated
  using (private.author_is_live(id));
create policy "anyone reads live media" on public.media for select to anon, authenticated
  using (private.media_is_live(id));

-- Contributors: their own articles and resources, until approval
create policy "contributors read own articles" on public.articles for select to authenticated
  using (private.is_staff() and created_by = (select auth.uid()));
create policy "contributors add articles" on public.articles for insert to authenticated
  with check (private.is_staff());
create policy "contributors edit own articles" on public.articles for update to authenticated
  using (private.is_staff() and created_by = (select auth.uid()) and status in ('draft', 'pending_review'))
  with check (private.is_staff() and created_by = (select auth.uid()) and status in ('draft', 'pending_review'));
create policy "contributors read own resources" on public.resources for select to authenticated
  using (private.is_staff() and created_by = (select auth.uid()));
create policy "contributors add resources" on public.resources for insert to authenticated
  with check (private.is_staff());
create policy "contributors edit own resources" on public.resources for update to authenticated
  using (private.is_staff() and created_by = (select auth.uid()) and status in ('draft', 'pending_review'))
  with check (private.is_staff() and created_by = (select auth.uid()) and status in ('draft', 'pending_review'));
create policy "staff read authors" on public.authors for select to authenticated using (private.is_staff());
create policy "staff read media" on public.media for select to authenticated using (private.is_staff());

-- Editors and administrators
do $$
declare t text;
begin
  foreach t in array array['articles', 'resources', 'field_reports', 'field_report_images', 'missionaries',
                           'missionary_private', 'prayer_focuses', 'authors', 'categories'] loop
    execute format('create policy "editors manage" on public.%I for all to authenticated using (private.is_editor()) with check (private.is_editor())', t);
  end loop;
end $$;
create policy "editors read consents" on public.missionary_consents for select to authenticated using (private.is_editor());
create policy "editors record consents" on public.missionary_consents for insert to authenticated with check (private.is_editor());
create policy "editors withdraw consents" on public.missionary_consents for update to authenticated
  using (private.is_editor()) with check (private.is_editor());
create policy "editors edit media details" on public.media for update to authenticated
  using (private.is_editor()) with check (private.is_editor());
create policy "editors read history" on public.status_events for select to authenticated using (private.is_editor());
create policy "editors read messages" on public.contact_messages for select to authenticated using (private.is_editor());
create policy "editors handle messages" on public.contact_messages for update to authenticated
  using (private.is_editor()) with check (private.is_editor());

-- Accounts and subscribers
create policy "people read their own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "administrators read profiles" on public.profiles for select to authenticated using (private.is_administrator());
create policy "administrators set roles" on public.profiles for update to authenticated
  using (private.is_administrator()) with check (private.is_administrator());
create policy "administrators read subscribers" on public.newsletter_subscribers for select to authenticated
  using (private.is_administrator());

-- site_settings and rate_limits have no policies: only the server and direct database access reach them.

-- ---------------------------------------------------------------------------
-- Image storage. Private bucket, readable only while attached to something live.
-- Uploads go through the server, which strips metadata first. The restrictive policies
-- keep direct writes out even if someone later adds a permissive storage policy.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 15728640, array['image/webp'])
on conflict (id) do nothing;

create policy "read live media files" on storage.objects for select to anon, authenticated
  using (bucket_id = 'media' and (private.media_path_is_live(name) or private.is_staff()));

create policy "no direct media uploads" on storage.objects as restrictive for insert to anon, authenticated
  with check (bucket_id <> 'media');
create policy "no direct media changes" on storage.objects as restrictive for update to anon, authenticated
  using (bucket_id <> 'media') with check (bucket_id <> 'media');
create policy "no direct media deletes" on storage.objects as restrictive for delete to anon, authenticated
  using (bucket_id <> 'media');
