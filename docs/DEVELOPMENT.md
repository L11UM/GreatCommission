# For developers

Only needed if you are changing the code. The website itself runs online. To set that up, see [SETUP.md](SETUP.md).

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

## Country pages

Each page at `/pray/[slug]` draws on three sources:

- **Live updates:** `lib/travel-advice.ts` reads GOV.UK's content API and keeps the sentences that describe the country. It caches each country for an hour. If GOV.UK can't be reached, the page says so and links to it.
- **Figures:** `lib/data/countries.json` is built from the World Factbook by `scripts/build-country-data.mts`. Change the script and run it again instead of editing the file.
- **Religious freedom:** the two lists in `lib/countries.ts` come from USCIRF's annual report.

`lib/prayer-points.ts` turns these into prayer points. Every point has to name its source.
