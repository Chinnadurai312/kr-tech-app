import { env } from "@/lib/env";
import { handler, json } from "@/lib/http";

export const dynamic = "force-dynamic";

/** How the admin area should sign in. The publishable key is safe to expose. */
export const GET = handler(async () => {
  const e = env();
  return json(
    e.DEMO_MODE
      ? { mode: "demo" }
      : { mode: "supabase", url: e.SUPABASE_URL, publishable_key: e.SUPABASE_PUBLISHABLE_KEY },
  );
});
