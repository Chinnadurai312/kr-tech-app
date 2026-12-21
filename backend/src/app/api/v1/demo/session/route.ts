import { demoSignIn } from "@/lib/auth";
import { env } from "@/lib/env";
import { limit } from "@/lib/guard";
import { handler, json, notFound, readJson } from "@/lib/http";

/** Sign-in for DEMO_MODE only. With Supabase, the browser signs in with Supabase Auth. */
export const POST = handler(async (req: Request) => {
  if (!env().DEMO_MODE) throw notFound();
  await limit(req, "demo-sign-in", 30, 600);
  const { email, password } = await readJson(req, 1000);
  return json({ access_token: demoSignIn(String(email ?? ""), String(password ?? "")) });
});
