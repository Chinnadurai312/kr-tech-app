import { env } from "./env";

export interface Email {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}
export interface EmailSender {
  send(email: Email): Promise<void>;
}

const resend = (key: string, from: string): EmailSender => ({
  async send({ to, subject, text, replyTo }) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text, reply_to: replyTo }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`Resend replied ${res.status}`);
  },
});

/** Without a key, record that an email would have gone out, but not who to or what it said. */
const logOnly: EmailSender = {
  async send() {
    console.info("[email] not sent: RESEND_API_KEY or EMAIL_FROM is not set");
  },
};

const sender = () => {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = env();
  return key && from ? resend(key, from) : logOnly;
};

/** The submission is already saved, so an email failure is logged and never fails the request. */
export async function sendAll(emails: (Email | null)[], via: EmailSender = sender()) {
  const results = await Promise.allSettled(emails.filter((e) => e !== null).map((e) => via.send(e)));
  for (const r of results) {
    if (r.status === "rejected") {
      console.error("[email] failed:", r.reason instanceof Error ? r.reason.message : "unknown");
    }
  }
}
