-- REAL CONTENT, waiting in Pending Review. An editor must open the sources, check each item and approve it.
-- Safe to run once on a production database. Nothing here is public until it is published in the admin.

insert into public.authors (id, name, title, bio) values
  ('11111111-1111-4111-8111-111111111111', 'Great Commission Network', 'News brief',
   'Drafted with AI assistance from the linked source and reviewed by an editor before publication.');

insert into public.articles (slug, title, dek, body, type, category_id, author_id, source_name, source_url, status)
select v.slug, v.title, v.dek, v.body, 'organizational_announcement', c.id, '11111111-1111-4111-8111-111111111111', v.source_name, v.source_url, 'pending_review'
from (values
  ('full-bible-now-in-807-languages', 'Full Bible now available in 807 languages, Wycliffe says',
   'Annual figures released for International Translation Day show 28 complete Bibles and 70 New Testaments launched in a year.',
   E'Readers and listeners in 807 languages now have the whole Bible, according to Wycliffe Bible Translators, whose yearly figures came out around International Translation Day on September 30.\n\nBy Wycliffe''s count, that puts a complete Bible within reach of about 6.2 billion people in their own language. Teams launched 28 full Bibles and 70 New Testaments over the 12 months.\n\n## What remains\n\nTranslation is active in 4,414 languages. Another 543 are thought to need a translation that nobody has begun, down from close to 1,900 five years earlier.\n\nSign languages lag far behind. Of 383 known sign languages, only American Sign Language has a complete Bible.\n\n*These are Wycliffe''s own figures, as reported by Gateway News on October 1, 2026.*',
   'bible-translation', 'Gateway News', 'https://gatewaynews.co.za/wycliffe-celebrates-remarkable-moment-as-bible-translation-advances-at-rapid-pace/'),
  ('imb-appoints-270-missionaries-in-2026', 'International Mission Board reports 270 missionaries appointed in 2026',
   'The Southern Baptist agency says it ends the year with more than 3,500 missionaries, and with its largest applicant pool in about two decades.',
   E'Trustees of the International Mission Board appointed 270 missionaries during 2026, an increase of 88 on the year before, the Southern Baptist agency said in its year-end review.\n\nThe board counts more than 3,500 missionaries and says its work reaches 155 countries. Its teams also include almost 400 global missionary partners.\n\nIts annual Lottie Moon Christmas Offering reached $212.5 million, which the agency calls a record.\n\n*This brief is based on the agency''s own review, published by Baptist Press on December 22, 2026.*',
   'mission-organizations', 'Baptist Press', 'https://www.baptistpress.com/resource-library/news/imb-year-in-review-2026-celebrates-god-at-work-among-nations-sees-growing-partnerships-unity/')
) as v (slug, title, dek, body, category, source_name, source_url)
join public.categories c on c.kind = 'news' and c.slug = v.category;

insert into public.resources (title, creator, description, url, category_id, link_checked_on, status)
select v.title, v.creator, v.description, v.url, c.id, '2026-12-28', 'pending_review'
from (values
  ('Perspectives', 'Perspectives USA', 'A fifteen-lesson course on God''s global purpose, taught through classes you can search for by location.', 'https://www.perspectives.org/', 'missions-education'),
  ('Operation World', 'Operation World, with WEC International and InterVarsity Press', 'A prayer guide to every nation, with country profiles, a prayer calendar and free presentation files.', 'https://operationworld.org/', 'missions-education'),
  ('Lausanne Movement library', 'Lausanne Movement', 'Reports, papers, videos and courses on global mission, including the State of the Great Commission report.', 'https://lausanne.org/', 'missions-education'),
  ('Pre-field training and debriefing', 'Mission Training International', 'Programs for people preparing to serve in another culture, and for workers processing their time abroad.', 'https://www.mti.org/', 'missionary-training'),
  ('Bible Translation Progress', 'Wycliffe Bible Translators USA', 'Current figures on translation work around the world and the languages still waiting for it to begin.', 'https://www.wycliffe.org/progress', 'bible-translation'),
  ('STEP Bible', 'STEP Bible', 'Free Bible study software with Greek and Hebrew word tools and interlinear texts. It can also be downloaded for use offline.', 'https://www.stepbible.org/', 'bible-study')
) as v (title, creator, description, url, category)
join public.categories c on c.kind = 'resource' and c.slug = v.category;
