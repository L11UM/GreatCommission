import "server-only";

const read = (name: string) => process.env[name]?.trim() || undefined;

// Vercel supplies the production address, so links and previews are right before a custom domain is set.
const vercelAddress = read("VERCEL_PROJECT_PRODUCTION_URL");
export const siteUrl = (
  read("NEXT_PUBLIC_SITE_URL") ?? (vercelAddress ? `https://${vercelAddress}` : "http://localhost:3000")
).replace(/\/$/, "");

export const supabaseEnv = () => {
  const url = read("SUPABASE_URL");
  const publishableKey = read("SUPABASE_PUBLISHABLE_KEY");
  return url && publishableKey ? { url, publishableKey, secretKey: read("SUPABASE_SECRET_KEY") } : null;
};

export const emailEnv = () => {
  const apiKey = read("RESEND_API_KEY");
  const from = read("EMAIL_FROM");
  return apiKey && from
    ? { apiKey, from, baseUrl: read("RESEND_BASE_URL") ?? "https://api.resend.com" }
    : null;
};

export const postalAddress = () => read("NEWSLETTER_POSTAL_ADDRESS");
export const contactEmail = () => read("CONTACT_EMAIL");

/** Demo content needs this flag and a database that allows it. Production deployments ignore the flag. */
export const showDemoContent = () => read("SHOW_DEMO_CONTENT") === "true" && read("VERCEL_ENV") !== "production";
