import { createHmac } from "node:crypto";
import { defineConfig } from "@playwright/test";

const port = 3100;
export const baseURL = `http://localhost:${port}`;

/** Signs a key with the published secret that every local Supabase uses. It opens nothing but the test database. */
function localKey(role: "anon" | "service_role") {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const body = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ iss: "supabase-demo", role, exp: 1983812996 })}`;
  return `${body}.${createHmac("sha256", "super-secret-jwt-token-with-at-least-32-characters-long").update(body).digest("base64url")}`;
}

export const local = {
  url: "http://127.0.0.1:54329",
  publishable: localKey("anon"),
  secret: localKey("service_role"),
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
