/**
 * Creates a staff account: npm run user:create -- person@example.org editor
 * Reads SUPABASE_URL and SUPABASE_SECRET_KEY from .env.local, and asks for a starting password.
 */
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline/promises";

const [email, role] = process.argv.slice(2);
if (!email?.includes("@") || !["administrator", "editor", "contributor"].includes(role)) {
  console.error("Usage: npm run user:create -- person@example.org administrator|editor|contributor");
  process.exit(1);
}
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const password = await prompt.question(`Starting password for ${email}, at least 12 characters (shown as you type): `);
prompt.close();
if (password.length < 12) {
  console.error("Use at least 12 characters.");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });
const created = await db.auth.admin.createUser({ email, password, email_confirm: true });
if (created.error) {
  console.error(created.error.message);
  process.exit(1);
}
const { error } = await db.from("profiles").update({ role }).eq("id", created.data.user.id);
if (error) {
  console.error(`The account exists but has no role: ${error.message}`);
  process.exit(1);
}
console.log(`Created ${email} as ${role}. Ask them to change the password after signing in.`);
