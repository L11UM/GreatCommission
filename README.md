# Great Commission Network

The World of Missions. One Place.

A missions news publication and resource network. This repository holds **Phase 1: The Publication**. See [ROADMAP.md](ROADMAP.md) for what comes next.

Built with Next.js, TypeScript, Tailwind CSS, Supabase and Resend.

## Run it on your computer

You need Node 22 or later. No accounts or Docker are needed.

```bash
npm install
cp .env.example .env.local
npm run db:local        # leave this running; it prints the local keys
```

Copy the three printed values into `.env.local`. The names differ: the anon key goes in `SUPABASE_PUBLISHABLE_KEY` and the service_role key in `SUPABASE_SECRET_KEY`. Set `SHOW_DEMO_CONTENT=true` to see the labeled sample content. Then, in a second terminal:

```bash
npm run user:create -- you@example.org administrator
npm run dev
```

The site is at http://localhost:3000 and the admin at http://localhost:3000/admin.

`db:local` uses [tinbase](https://github.com/tinbase/tinbase), a small stand-in for Supabase that runs real PostgreSQL. It is a development tool only. If you have Docker, `npx supabase start` works too.

## Put it online

1. **Supabase.** Create a project, then apply the migrations:
   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```
   Do not add `--include-seed`: `seed.sql` is demonstration content. In the dashboard, under Authentication, turn off new user signups.
2. **First account.** With the production values in `.env.local`, run `npm run user:create -- you@example.org administrator`.
3. **Launch drafts (optional).** Run `supabase/launch_content.sql` once in the Supabase SQL editor. It adds two news briefs and six resources to the review queue. Nothing in it is public until an editor approves and publishes it.
4. **Resend.** Verify your sending domain and create an API key.
5. **Vercel.** Import the repository and set every variable in `.env.example`. Leave `SHOW_DEMO_CONTENT` as `false`.
6. **Check it on the real services.** Publish and take down an article, upload a photo, and go through newsletter signup, confirmation and unsubscribe. The automated tests use local stand-ins, so this is the first time the real ones are involved.

## How publishing works

Draft → Pending Review → Approved → Published → Archived

| Role | Can do |
|---|---|
| Contributor | Write articles and suggest resources, and send them for review |
| Editor | Everything above, plus approve, publish, take down, manage missionaries, consent, prayer focus, messages |
| Administrator | Everything above, plus roles and subscribers |

These rules are enforced in the database (`supabase/migrations/20261228000002_access.sql`), so they also hold for direct API calls.

### Protecting missionaries

- Profiles and reports start private. Publishing is refused unless recorded consent covers the name, photo, location and story being shown.
- Withdrawing consent takes the affected pages down at once. Taking down a profile hides that person's reports too.
- Real names, exact locations and contact details live in `missionary_private`. No public code reads it, and the database refuses it to everyone except editors and administrators.
- Uploaded photos are rebuilt from their pixels, which removes location and camera data. Browsers can't upload to storage directly.
- A photo that is taken down can stay in caches for up to about five minutes after its page is gone. Copies that other people or search engines saved are outside our control.

## Checks

```bash
npm run lint
npm run typecheck
npm test                          # unit tests and database access rules
npx playwright install chromium   # once
npm run test:e2e                  # full journeys against a production build
```

## Where things are

| Path | What it holds |
|---|---|
| `app/(site)` | Public pages |
| `app/admin` | Admin pages and actions |
| `components` | Shared interface |
| `lib/content.ts` | Every public database query |
| `lib/admin.ts` | The admin's forms and status buttons |
| `supabase/migrations` | Tables, access rules, workflow |
| `tests` | Unit, access and end-to-end tests |

## Decisions

- **Typefaces.** Libre Caslon Condensed and Libre Franklin, both open licensed and served from the site itself.
- **Caching.** Public pages refresh within a minute, and immediately after any change in the admin. This uses Next.js's established revalidation model instead of the newer Cache Components, so that missing pages return a true 404. Next.js plans to make Cache Components the default in its next major version, so a migration will be needed then.
- **Contributors don't handle field reports.** Editors enter them in Phase 1, which keeps missionary records to fewer people.
- **"Verified Reporting" and "Organizational Announcement" need a source link** before they can be published.
- **Search** covers news and resources. Site-wide search comes in Phase 2.
- **A Privacy page was added,** because the site collects email addresses and messages. The owner should review it.
- **Signup and contact forms** show a plain notice instead of a form when their services aren't configured.
- **Newsletter signup stays closed** until a mailing address is set, because every issue has to carry one.
- **Uploads are limited to 4 MB,** which keeps them within Vercel's request limit.
- **The list of nations** follows United Nations membership and says so.
- **Password resets** are done from the Supabase dashboard for now. Staff can change their own password in the admin.
