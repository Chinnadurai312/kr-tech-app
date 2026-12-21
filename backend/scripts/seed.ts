import { createClient } from "@supabase/supabase-js";
import { seed } from "../src/seed/content";

/** Adds starting content. Safe to repeat: existing rows are never overwritten. */
const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in backend/.env.local first.");
  process.exit(1);
}
const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

for (const [table, rows] of Object.entries(seed)) {
  const clean = rows.map((row) => {
    const copy: Record<string, unknown> = { ...row };
    delete copy.service_slugs; // stored in join tables, and empty in the seed
    delete copy.industry_slugs;
    return copy;
  });
  const { error } = await db.from(table).upsert(clean, { onConflict: "id", ignoreDuplicates: true });
  if (error) {
    console.error(`${table}: ${error.message}`);
    process.exit(1);
  }
  console.log(`${table}: ${rows.length} checked`);
}
