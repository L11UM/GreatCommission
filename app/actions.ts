"use server";

import { sendEmail, emailReady } from "@/lib/email";
import { contactEmail } from "@/lib/env";
import { type FormState, isEmail, looksAutomated, text, withinRateLimit } from "@/lib/forms";
import { confirmSubscription, requestSubscription, signupOpen, unsubscribe } from "@/lib/newsletter";
import { serviceClient } from "@/lib/supabase";

const checkInbox = "Check your inbox for a link to confirm your subscription.";
const tooMany = "Too many attempts from this connection. Try again in an hour.";

export async function subscribe(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email", 254);
  if (!isEmail(email)) return { ok: false, message: "Enter a full email address, such as name@example.com." };
  if (looksAutomated(form)) return { ok: true, message: checkInbox };
  const db = serviceClient();
  if (!db || !signupOpen()) return { ok: false, message: "Signup isn’t open yet. Your address was not saved." };
  try {
    if (!(await withinRateLimit(db, "subscribe", 5, 3600))) return { ok: false, message: tooMany };
    await requestSubscription(email, text(form, "source", 200));
    return { ok: true, message: checkInbox };
  } catch (error) {
    console.error("Newsletter signup failed:", error instanceof Error ? error.message : "unknown error");
    return { ok: false, message: "The confirmation email could not be sent. Try again in a few minutes." };
  }
}

export async function confirm(_: FormState, form: FormData): Promise<FormState> {
  return (await confirmSubscription(text(form, "token", 100)))
    ? { ok: true, message: "You’re subscribed. The next issue of The Mission Dispatch will come to your inbox." }
    : { ok: false, message: "This link has expired or was already used. Sign up again to get a new one." };
}

export async function leave(_: FormState, form: FormData): Promise<FormState> {
  return (await unsubscribe(text(form, "token", 100)))
    ? { ok: true, message: "You’re unsubscribed. We won’t email you again unless you sign up again." }
    : { ok: false, message: "This unsubscribe link isn’t valid. Use the link in your most recent email." };
}

const contactTopics = ["A news tip or correction", "Sharing a field report", "A resource suggestion", "What missionaries need", "Permission or takedown request", "Something else"];

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  const name = text(form, "name", 120);
  const email = text(form, "email", 254);
  const topic = text(form, "topic", 80);
  const message = text(form, "message", 5000);
  const sent = { ok: true, message: "Your message was sent. We read every one." };
  if (!name || !message || !contactTopics.includes(topic)) return { ok: false, message: "Fill in your name, a topic and a message." };
  if (!isEmail(email)) return { ok: false, message: "Enter a full email address so we can reply." };
  if (looksAutomated(form)) return sent;
  const db = serviceClient();
  if (!db) return { ok: false, message: "The contact form isn’t connected yet. Your message was not sent." };
  try {
    if (!(await withinRateLimit(db, "contact", 5, 3600))) return { ok: false, message: tooMany };
    const { error } = await db.from("contact_messages").insert({ name, email, topic, message });
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("Contact form failed:", error instanceof Error ? error.message : "unknown error");
    return { ok: false, message: "Your message could not be sent. Try again in a few minutes." };
  }
  // The message is already saved in the admin, so a failed notification does not lose it.
  const to = contactEmail();
  if (to && emailReady()) {
    await sendEmail({
      to,
      replyTo: email,
      subject: `GCN contact form: ${topic}`,
      text: "A new message is waiting in the GCN admin under Messages.",
    }).catch((error) => console.error("Contact notification failed:", error.message));
  }
  return sent;
}
