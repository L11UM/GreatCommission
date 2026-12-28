import "server-only";
import { emailEnv } from "./env";

type Message = { to: string; subject: string; text: string; html?: string; replyTo?: string; headers?: Record<string, string> };

export const emailReady = () => emailEnv() !== null;

/** Sends one email through Resend. Throws if it was not accepted, so callers never report a false success. */
export async function sendEmail({ to, subject, text, html, replyTo, headers }: Message) {
  const env = emailEnv();
  if (!env) throw new Error("Email is not configured.");
  const response = await fetch(`${env.baseUrl}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.from, to: [to], subject, text, html, reply_to: replyTo, headers }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Email was not accepted (${response.status}).`);
}
