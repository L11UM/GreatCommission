import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createBackend } from "tinbase";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const URL = "http://localhost:54321";

/** A throwaway Supabase-compatible database with the real migrations applied. */
export async function startBackend() {
  const dir = path.resolve(__dirname, "../../supabase/migrations");
  const migrations = readdirSync(dir)
    .sort()
    .map((file) => ({ name: file.replace(/\.sql$/, ""), sql: readFileSync(path.join(dir, file), "utf8") }));
  const backend = await createBackend({ migrations });
  const connect = (key: string): SupabaseClient =>
    createClient(URL, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => backend.fetch(new Request(input as RequestInfo, init)) },
    });

  const service = connect(backend.serviceRoleKey);

  async function user(email: string, role: "administrator" | "editor" | "contributor" | null) {
    const password = "local-test-only-1234";
    const created = await service.auth.admin.createUser({ email, password, email_confirm: true });
    if (created.error) throw created.error;
    const id = created.data.user.id;
    if (role) {
      const { error } = await service.from("profiles").update({ role }).eq("id", id);
      if (error) throw error;
    }
    const client = connect(backend.anonKey);
    const signedIn = await client.auth.signInWithPassword({ email, password });
    if (signedIn.error) throw signedIn.error;
    return { id, client };
  }

  return { service, anon: connect(backend.anonKey), user, connect };
}

export type TestBackend = Awaited<ReturnType<typeof startBackend>>;
