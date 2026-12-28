# For editors

Sign in at `/admin` on the website.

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

## Adding someone to the team

In Supabase, open Authentication, then Users, and add them with a starting password. Then choose their role under Team in the admin.
