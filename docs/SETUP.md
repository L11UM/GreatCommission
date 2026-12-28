# Putting the site online

Everything here happens in your web browser. There is nothing to download or install.

## 1. Get the site live

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Choose this repository and press **Deploy**.

Vercel gives you a web address that anyone can visit. The pages work right away. News, signup, the contact form and the admin start working after the next steps.

From now on, every change to the `main` branch updates the site by itself.

## 2. Connect the database

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. Open **SQL Editor**. Copy in the contents of each file below, one at a time and in this order, and run it:
   1. [`20261228000001_schema.sql`](../supabase/migrations/20261228000001_schema.sql)
   2. [`20261228000002_access.sql`](../supabase/migrations/20261228000002_access.sql)
   3. [`launch_content.sql`](../supabase/launch_content.sql), which is optional. It puts two news briefs and six resources in your review queue. They stay private until you publish them.

   Don't run `seed.sql`. It holds made-up sample content for design work.
3. Under **Authentication**, turn off new user signups.
4. Under **Authentication > Users**, add yourself with a strong password. Then run this in the SQL Editor, with your own email address:
   ```sql
   update public.profiles set role = 'administrator' where email = 'you@example.org';
   ```
5. In Vercel, open your project's **Settings > Environment Variables** and add these. The values are in Supabase under **Project Settings > API Keys**, and the project URL is on the same settings pages.

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | Project URL |
   | `SUPABASE_PUBLISHABLE_KEY` | Publishable key |
   | `SUPABASE_SECRET_KEY` | Secret key. It unlocks everything, so never share it or paste it anywhere else. |
6. In Vercel, open **Deployments** and redeploy the latest one so it picks up the new values.

You can now sign in at `/admin` on your site.

## 3. Turn on the newsletter

1. Create an account at [resend.com](https://resend.com), verify your domain and create an API key.
2. Add these in Vercel, then redeploy:

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | Your Resend key |
   | `EMAIL_FROM` | For example `The Mission Dispatch <dispatch@yourdomain.org>` |
   | `NEWSLETTER_POSTAL_ADDRESS` | The mailing address shown in every email |
   | `CONTACT_EMAIL` | Where to send contact form alerts |

## 4. Use your own web address

Add your domain in Vercel under **Settings > Domains**. Then add `NEXT_PUBLIC_SITE_URL` with the full address, such as `https://yourdomain.org`, and redeploy.

## 5. Check it

Publish an article and take it down, upload a photo, send yourself a contact message, and go through newsletter signup, confirmation and unsubscribe.
