import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";
import { supabaseEnv } from "./env";

const stateless = { auth: { persistSession: false, autoRefreshToken: false } };

/** Reads what any visitor may read. Safe to use in cached pages. */
export function publicClient() {
  const env = supabaseEnv();
  return env ? createClient(env.url, env.publishableKey, stateless) : null;
}

/** Acts as the signed-in person. The database decides what they may do. */
export async function sessionClient() {
  const env = supabaseEnv();
  if (!env) return null;
  const store = await cookies();
  return createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies. proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/** Bypasses every access rule. Use only after checking the caller, for uploads and public form submissions. */
export function serviceClient() {
  const env = supabaseEnv();
  return env?.secretKey ? createClient(env.url, env.secretKey, stateless) : null;
}

export type Role = "administrator" | "editor" | "contributor";
export type Staff = { id: string; email: string; name: string; role: Role };

/** The signed-in staff member, or null. Accounts without a role count as signed out. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const client = await sessionClient();
  if (!client) return null;
  const { data } = await client.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await client
    .from("profiles")
    .select("id, email, display_name, role")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile?.role) return null;
  return { id: profile.id, email: profile.email ?? "", name: profile.display_name, role: profile.role };
});
