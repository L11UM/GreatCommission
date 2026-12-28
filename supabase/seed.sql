-- DEMONSTRATION CONTENT, for local design work only. Never run this on a production database.
-- Every row is marked is_demo and describes the layout instead of imitating real news or real people.

update public.site_settings set demo_content_visible = true;

insert into public.authors (id, name, title, bio) values
  ('00000000-0000-4000-8000-00000000000a', 'Demonstration Author', 'Sample byline', 'This line shows where a short author biography goes. This author does not exist.');

insert into public.articles (slug, title, dek, body, type, category_id, author_id, source_name, source_url, featured, status, is_demo, publish_at)
select v.slug, v.title, v.dek, v.body, v.type::public.article_type, c.id, '00000000-0000-4000-8000-00000000000a',
       v.source_name, v.source_url, v.featured, 'published', true, now() - v.age::interval
from (values
  ('demo-lead-story', 'A sample lead story, set large enough to carry the front page alone',
   'This summary shows how an opening paragraph sits under a lead headline. The text is a placeholder and reports nothing.',
   E'This is demonstration text. It exists so that editors can judge the length of a line, the space between paragraphs and the weight of a heading before real reporting takes its place.\n\nA second paragraph shows the rhythm of a longer passage. Real articles will summarize their sources in original words and link to them.\n\n## A heading inside a story\n\nHeadings break up longer pieces. Lists work too:\n\n- A first sample point\n- A second sample point with a [sample link](https://example.org)\n- A third sample point\n\n> This is what a highlighted passage looks like. Nobody said it.\n\nA closing paragraph shows how a story ends.',
   'verified_reporting', 'global-missions', 'Example source (placeholder)', 'https://example.org', true, '1 hour'),
  ('demo-announcement', 'A sample announcement, labeled so readers know who is speaking', 'Placeholder summary for an organizational announcement.',
   'Demonstration text for an organizational announcement.', 'organizational_announcement', 'mission-organizations', 'Example organization (placeholder)', 'https://example.org', false, '3 hours'),
  ('demo-opinion', 'A sample opinion piece carries its own mark', 'Placeholder summary for an opinion article.',
   'Demonstration text for an opinion article.', 'opinion', 'missionary-movements', '', '', false, '1 day'),
  ('demo-firsthand', 'A sample firsthand account appears among the news', 'Placeholder summary for a firsthand account.',
   'Demonstration text for a firsthand account.', 'firsthand_account', 'evangelism', '', '', false, '2 days'),
  ('demo-short', 'A short sample headline', 'Placeholder summary.', 'Demonstration text.', 'verified_reporting', 'bible-translation', 'Example source (placeholder)', 'https://example.org', false, '3 days'),
  ('demo-column-one', 'Sample headline for the first newspaper column', 'Placeholder summary.', 'Demonstration text.', 'verified_reporting', 'church-planting', 'Example source (placeholder)', 'https://example.org', false, '4 days'),
  ('demo-column-two', 'A longer sample headline that runs onto several lines to test how the columns balance', 'Placeholder summary.', 'Demonstration text.', 'opinion', 'technology-and-missions', '', '', false, '5 days'),
  ('demo-column-three', 'Sample headline on humanitarian work', 'Placeholder summary.', 'Demonstration text.', 'organizational_announcement', 'humanitarian-missions', 'Example organization (placeholder)', 'https://example.org', false, '6 days'),
  ('demo-column-four', 'One more sample headline', 'Placeholder summary.', 'Demonstration text.', 'verified_reporting', 'global-missions', 'Example source (placeholder)', 'https://example.org', false, '7 days')
) as v (slug, title, dek, body, type, category, source_name, source_url, featured, age)
join public.categories c on c.kind = 'news' and c.slug = v.category;

insert into public.missionaries (id, slug, public_name, is_pseudonym, region, summary, status, is_demo) values
  ('00000000-0000-4000-8000-00000000000b', 'demo-missionary', 'Demonstration Missionary', true, 'Southeast Asia',
   'This profile shows the layout. The person does not exist.', 'draft', true);
insert into public.missionary_consents (missionary_id, covers_name, covers_photo, covers_location, covers_story, method, granted_on, notes) values
  ('00000000-0000-4000-8000-00000000000b', true, true, true, true, 'Demonstration record', current_date, 'Not a real person.');
update public.missionaries set status = 'published' where slug = 'demo-missionary';

insert into public.field_reports (slug, title, dek, body, format, missionary_id, region, featured, status, is_demo, publish_at) values
  ('demo-report', 'A sample field report opens on the place it came from', 'Placeholder summary. No one sent this report.',
   E'This is demonstration text for a field report.\n\nReal reports are told in the missionary''s own words and published only with recorded consent.',
   'ministry_update', '00000000-0000-4000-8000-00000000000b', 'Southeast Asia', true, 'published', true, now() - interval '2 hours'),
  ('demo-report-withheld', 'A sample report whose location is withheld', 'This shows what readers see when naming even a region would be unsafe.',
   'Demonstration text.', 'prayer_request', '00000000-0000-4000-8000-00000000000b', '', false, 'published', true, now() - interval '2 days'),
  ('demo-report-interview', 'A sample interview', 'Placeholder summary for an interview.',
   'Demonstration text.', 'interview', '00000000-0000-4000-8000-00000000000b', 'West Africa', false, 'published', true, now() - interval '4 days');

insert into public.resources (title, creator, description, url, category_id, status, is_demo)
select 'Sample resource', 'Demonstration creator', 'This entry shows the layout. It is not a real resource.', 'https://example.org', id, 'published', true
from public.categories where kind = 'resource' and slug = 'missionary-training';

insert into public.prayer_focuses (title, body, starts_on, ends_on, status, is_demo) values
  ('A sample prayer focus for the week', 'This placeholder shows the layout. Real prayer needs come from named sources or from people who asked us to share them.',
   current_date - 1, current_date + 6, 'published', true);
