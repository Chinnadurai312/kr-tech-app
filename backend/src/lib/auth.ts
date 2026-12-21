import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "./env";
import { ApiError } from "./http";
import type { Scope } from "./store";
import { supabaseClient } from "./store-supabase";

export type Role = "admin" | "editor";
export interface Staff {
  id: string | null;
  email: string;
  role: Role;
  scope: Scope;
}

const unauthorized = () => new ApiError(401, "unauthorized", "Please sign in.");

/** Checks the bearer token and role. Every admin handler calls this before touching data. */
export async function requireStaff(req: Request, role?: "admin"): Promise<Staff> {
  const token = /^Bearer (\S+)$/i.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token) throw unauthorized();
  const staff = env().DEMO_MODE ? demoStaff(token) : await supabaseStaff(token);
  if (role === "admin" && staff.role !== "admin") {
    throw new ApiError(403, "forbidden", "Only admins can do that.");
  }
  return staff;
}

async function supabaseStaff(token: string): Promise<Staff> {
  const scope: Scope = { as: "staff", token };
  const { data, error } = await supabaseClient({ as: "public" }).auth.getUser(token);
  if (error || !data.user) throw unauthorized();
  const profile = await supabaseClient(scope).from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile.error) throw new Error("could not read profile");
  if (!profile.data) throw new ApiError(403, "forbidden", "This account has no staff access.");
  return { id: data.user.id, email: data.user.email ?? "", role: profile.data.role as Role, scope };
}

/* Demo sign-in. The signing key is random and never leaves this process. */

const holder = globalThis as typeof globalThis & { __krtechDemoKey?: Buffer };
const sign = (value: string) =>
  createHmac("sha256", (holder.__krtechDemoKey ??= randomBytes(32)))
    .update(value)
    .digest("base64url");
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));

const DEMO_USERS: Record<string, Role> = { "admin@krtech.demo": "admin", "editor@krtech.demo": "editor" };

export function demoSignIn(email: string, password: string): string {
  const role = Object.hasOwn(DEMO_USERS, email) ? DEMO_USERS[email] : null;
  if (!role || !same(password, env().DEMO_ADMIN_PASSWORD!)) {
    throw new ApiError(401, "bad_credentials", "Email or password is incorrect.");
  }
  const payload = Buffer.from(JSON.stringify({ email, role, exp: Date.now() + 8 * 3600_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function demoStaff(token: string): Staff {
  const [payload, signature = ""] = token.split(".");
  if (!same(signature, sign(payload))) throw unauthorized();
  const { email, role, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
  if (exp < Date.now()) throw unauthorized();
  return { id: null, email, role, scope: { as: "staff", token } };
}
