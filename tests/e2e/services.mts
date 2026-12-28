/** Test stand-ins: a throwaway database with the real migrations, and a mailbox that answers like Resend. */
import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { createBackend } from "tinbase";
import { serve } from "tinbase/node";

const root = path.resolve(import.meta.dirname, "../../supabase");
const sql = (file: string) => readFileSync(path.join(root, file), "utf8");
const migrations = readdirSync(path.join(root, "migrations")).sort().map((file) => ({ name: file.replace(/\.sql$/, ""), sql: sql(`migrations/${file}`) }));
const backend = await createBackend({ migrations, seedSql: `${sql("seed.sql")}\n${sql("launch_content.sql")}` });
await serve(backend, { port: 54329 });

const db = createClient("http://127.0.0.1:54329", backend.serviceRoleKey, { auth: { persistSession: false } });
for (const role of ["administrator", "editor", "contributor"]) {
  const { data, error } = await db.auth.admin.createUser({ email: `${role}@example.test`, password: "local-test-only-1234", email_confirm: true });
  if (error) throw error;
  const updated = await db.from("profiles").update({ role }).eq("id", data.user.id);
  if (updated.error) throw updated.error;
}

const sent: unknown[] = [];
createServer((request, response) => {
  if (request.method === "GET") return response.end(JSON.stringify(sent));
  let body = "";
  request.on("data", (chunk) => (body += chunk)).on("end", () => {
    sent.push(JSON.parse(body));
    response.setHeader("Content-Type", "application/json").end(JSON.stringify({ id: "test" }));
  });
}).listen(54330, "127.0.0.1");
