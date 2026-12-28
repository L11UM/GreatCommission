import "server-only";
import { randomBytes } from "node:crypto";
import { emailReady, sendEmail } from "./email";
import { postalAddress, siteUrl } from "./env";
import { hash } from "./forms";
import { serviceClient } from "./supabase";

export const consentText =
  "Send me The Mission Dispatch, GCN’s email newsletter. I can unsubscribe at any time.";

const RESEND_AFTER_MS = 10 * 60 * 1000;
const TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

/** Signup needs a database, a working mailer and the mailing address that every issue must carry. */
export const signupOpen = () => Boolean(serviceClient() && emailReady() && postalAddress());

const footer = (unsubscribeUrl: string) =>
  `Great Commission Network\n${postalAddress()}\n\nUnsubscribe: ${unsubscribeUrl}`;

/** Records the request and emails a confirmation link. Reveals nothing about existing subscribers. */
export async function requestSubscription(email: string, sourcePage: string) {
  const db = serviceClient();
  if (!db) throw new Error("The database is not configured.");
  const address = email.toLowerCase();

  const existing = await db
    .from("newsletter_subscribers")
    .select("status, confirm_sent_at")
    .eq("email", address)
    .maybeSingle();
  if (existing.error) throw new Error(existing.error.message);
  if (existing.data?.status === "confirmed") return;
  const lastSent = existing.data?.confirm_sent_at ? Date.parse(existing.data.confirm_sent_at) : 0;
  if (existing.data?.status === "pending" && Date.now() - lastSent < RESEND_AFTER_MS) return;

  const token = randomBytes(32).toString("base64url");
  const saved = await db
    .from("newsletter_subscribers")
    .upsert(
      {
        email: address,
        status: "pending",
        consent_text: consentText,
        source_page: sourcePage,
        confirm_token_hash: hash(token),
        confirm_sent_at: new Date().toISOString(),
        requested_at: new Date().toISOString(),
        confirmed_at: null,
        unsubscribed_at: null,
      },
      { onConflict: "email" },
    )
    .select("unsubscribe_token")
    .single();
  if (saved.error) throw new Error(saved.error.message);

  const confirmUrl = `${siteUrl}/newsletter/confirm?token=${token}`;
  const unsubscribeUrl = `${siteUrl}/newsletter/unsubscribe?token=${saved.data.unsubscribe_token}`;
  try {
    await sendEmail({
      to: address,
      subject: "Confirm your subscription to The Mission Dispatch",
      text: [
        "Someone, we hope you, asked to receive The Mission Dispatch at this address.",
        `Confirm your subscription: ${confirmUrl}`,
        "The link works for 7 days. If this wasn’t you, ignore this email and you won’t hear from us again.",
        footer(unsubscribeUrl),
      ].join("\n\n"),
      headers: {
        "List-Unsubscribe": `<${siteUrl}/api/newsletter/unsubscribe?token=${saved.data.unsubscribe_token}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
  } catch (error) {
    // Let the person try again straight away rather than waiting out the resend delay.
    await db.from("newsletter_subscribers").update({ confirm_sent_at: null }).eq("email", address);
    throw error;
  }
}

export async function confirmSubscription(token: string): Promise<boolean> {
  const db = serviceClient();
  if (!db || !token) return false;
  const { data, error } = await db
    .from("newsletter_subscribers")
    .update({ status: "confirmed", confirmed_at: new Date().toISOString(), confirm_token_hash: null })
    .eq("confirm_token_hash", hash(token))
    .eq("status", "pending")
    .gt("confirm_sent_at", new Date(Date.now() - TOKEN_LIFETIME_MS).toISOString())
    .select("id");
  if (error) throw new Error(error.message);
  return data.length === 1;
}

export async function unsubscribe(token: string): Promise<boolean> {
  const db = serviceClient();
  if (!db || !/^[0-9a-f-]{36}$/i.test(token)) return false;
  const { data, error } = await db
    .from("newsletter_subscribers")
    .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString(), confirm_token_hash: null })
    .eq("unsubscribe_token", token)
    .select("id");
  if (error) throw new Error(error.message);
  return data.length === 1;
}
