import { defineConfig } from "@playwright/test";

const port = 3100;
export const baseURL = `http://localhost:${port}`;

// Public keys that every local Supabase uses. They open nothing but a database on this machine.
export const local = {
  url: "http://127.0.0.1:54329",
  publishable: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0",
  secret: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU",
  mailbox: "http://127.0.0.1:54330",
};

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: 1,
  reporter: "list",
  use: { baseURL, launchOptions: { executablePath: process.env.CHROME || undefined } },
  webServer: [
    { command: "npx tsx tests/e2e/services.mts", url: `${local.mailbox}/sent`, timeout: 120_000 },
    {
      // A production build, with the demo flag off, against a database that does contain demo content.
      command: `npx tsx tests/e2e/wait.mts && npx next build && npx next start -p ${port}`,
      url: `${baseURL}/robots.txt`,
      timeout: 300_000,
      env: {
        NEXT_PUBLIC_SITE_URL: baseURL,
        SUPABASE_URL: local.url,
        SUPABASE_PUBLISHABLE_KEY: local.publishable,
        SUPABASE_SECRET_KEY: local.secret,
        RESEND_API_KEY: "local-test",
        RESEND_BASE_URL: local.mailbox,
        EMAIL_FROM: "The Mission Dispatch <dispatch@example.test>",
        NEWSLETTER_POSTAL_ADDRESS: "Test Address, Example City",
        CONTACT_EMAIL: "editor@example.test",
        SHOW_DEMO_CONTENT: "false",
      },
    },
  ],
});
