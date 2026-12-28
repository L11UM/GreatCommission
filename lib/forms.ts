import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

export type FormState = { ok: boolean; message: string } | null;

export const text = (form: FormData, name: string, max = 5000) =>
  String(form.get(name) ?? "").trim().slice(0, max);

export const isEmail = (value: string) => value.length <= 254 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(value);

/** People never see the "website" field, so anything in it came from a bot. */
export const looksAutomated = (form: FormData) => text(form, "website") !== "";

export const hash = (value: string) => createHash("sha256").update(value).digest("hex");

/** Counts attempts per visitor. Addresses are stored only as a hash that changes every day. */
export async function withinRateLimit(db: SupabaseClient, action: string, max: number, windowSeconds: number) {
  const list = await headers();
  const address = list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const key = `${action}:${hash(`${process.env.SUPABASE_SECRET_KEY}:${day}:${address}`)}`;
  const { data, error } = await db.rpc("hit_rate_limit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
  if (error) throw new Error(error.message);
  return data === true;
}
