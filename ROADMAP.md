# Roadmap

## Phase 1: The Publication (built)

Homepage, News, Field Reports, Resources, newsletter signup, About, Contact, Editorial Standards, Privacy, and the admin. Explore, Become a Missionary, Give and Store have starter pages.

Remaining before launch: connect the real services, review the launch drafts, add first articles and licensed photos, and write the statement of faith.

## Things people can use (built)

- **Pray for the nations:** one nation a day, a page for each of the 193 UN member states, and a calendar to subscribe to. The rotation starts again with Afghanistan on January 1, 2027. Each country page also shows:
  - what's going on there, read every hour from the UK government's travel advice
  - specific things to pray for, each with its source and year
  - how to become a missionary there

  The figures come from the final edition of the World Factbook, which closed in February 2026, so they will age. Religious freedom status comes from the US Commission on International Religious Freedom's 2026 report. Update that list in `lib/countries.ts` when the 2027 report comes out.
- **The Bible in any language**, **For churches** and **The good news**
- **From maybe to sent:** eight stages from first questions to the first year, one step at a time, with a debt and a support calculator. Progress stays in the visitor's browser. The steps are in `lib/path.ts`. Keep each step's `id` when you edit it.
- **Build a care team:** a printable kit for churches, with crisis guidance and care groups for missionaries. Recheck the care groups' websites every few months. Both guides need review by experienced missionaries.
- **Questions to ask a sending organization**, on Become a Missionary

Scripture is quoted from the World English Bible, which is in the public domain. Country links go to Operation World, whose terms don't allow its text to be copied here.

## Phase 2: Missions Discovery

- Country and region directory, people groups, Bible translation and prayer. An interactive map may follow.
- Organization directory and full missionary profiles
- Opportunity directory with filters
- Become a Missionary guides
- Site-wide search

**Resolve first: data rights.** Joshua Project's [terms](https://joshuaproject.net/help/terms), checked December 28, 2026, allow free non-commercial use with a visible, linked credit. They bar reproducing substantial amounts of data without permission and services that largely overlap with theirs. A people-group directory probably needs written permission. The store and any paid listings may also affect the "non-commercial" condition. Check SIL's terms as well.

## Phase 3: Community and Giving

- Verified organizations and projects, linked to their own giving pages. GCN does not process donations.
- Submissions from approved missionaries and organizations, through editorial review
- Prayer resources
- Store, starting as a catalog with no cart

**Resolve first:** what counts as "verified" for an organization, any payment GCN receives, and where store profits go.

## Phase 4: Automation

- AI-assisted newsroom that feeds the existing Pending Review queue
- Newsletter sending and issue archive
- X publishing after human approval

## How the database is ready for this

New tables can reuse the shared workflow trigger, status history and access helpers in `supabase/migrations/20261228000002_access.sql`. Organizations and countries can be linked to articles, field reports and resources with new join tables, without changing existing ones.
