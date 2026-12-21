import { createHash } from "node:crypto";
import { env } from "./env";
import { ApiError } from "./http";
import { store } from "./store";

/** The proxy in front of the API sets this header, so the last entry is the one to trust. */
const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";

export async function limit(req: Request, action: string, max: number, windowSeconds: number) {
  // Store a keyed hash, not the address itself.
  const who = createHash("sha256")
    .update(`${env().SUPABASE_SECRET_KEY ?? "demo"}:${clientIp(req)}`)
    .digest("hex");
  if (!(await store({ as: "service" }).rateLimit(`${action}:${who}`, max, windowSeconds))) {
    throw new ApiError(429, "rate_limited", "Too many attempts. Please try again in a few minutes.");
  }
}

export async function verifyTurnstile(req: Request, token: unknown) {
  const secret = env().TURNSTILE_SECRET_KEY;
  if (!secret) return; // env() makes this mandatory in production.
  const failed = new ApiError(400, "captcha_failed", "We could not confirm you are human. Please try again.");
  if (typeof token !== "string" || !token) throw failed;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: clientIp(req) }),
    signal: AbortSignal.timeout(5000),
  });
  const result = (await res.json()) as { success?: boolean };
  if (!result.success) throw failed;
}

/** Hidden field that people never see. Bots that fill it get a success reply and nothing is saved. */
export const isBot = (value: unknown) => typeof value === "string" && value.trim() !== "";
