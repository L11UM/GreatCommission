import { NextResponse, type NextRequest } from "next/server";
import { publicClient, sessionClient } from "@/lib/supabase";
import type { SupabaseClient } from "@supabase/supabase-js";

async function load(db: SupabaseClient | null, id: string) {
  if (!db) return null;
  const { data } = await db.from("media").select("path").eq("id", id).maybeSingle();
  if (!data) return null;
  return (await db.storage.from("media").download(data.path)).data;
}

/** Serves an image only while it is attached to something published. Signed-in staff can see the rest. */
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { "Content-Type": "image/webp", "X-Content-Type-Options": "nosniff" };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse(null, { status: 404 });

  const live = await load(publicClient(), id);
  if (live) return new NextResponse(live, { headers: { ...headers, "Cache-Control": "public, max-age=300" } });

  const draft = await load(await sessionClient(), id);
  if (draft) return new NextResponse(draft, { headers: { ...headers, "Cache-Control": "private, no-store" } });
  return new NextResponse(null, { status: 404, headers: { "Cache-Control": "no-store" } });
}
