import { NextResponse, type NextRequest } from "next/server";
import { siteUrl } from "@/lib/env";
import { unsubscribe } from "@/lib/newsletter";

/** One-click unsubscribe, used by the button that mail apps show (RFC 8058). */
export async function POST(request: NextRequest) {
  const done = await unsubscribe(request.nextUrl.searchParams.get("token") ?? "");
  return new NextResponse(null, { status: done ? 200 : 404 });
}

/** Opened in a browser, it leads to the page with a button, so link scanners don't unsubscribe anyone. */
export function GET(request: NextRequest) {
  const token = encodeURIComponent(request.nextUrl.searchParams.get("token") ?? "");
  return NextResponse.redirect(`${siteUrl}/newsletter/unsubscribe?token=${token}`);
}
