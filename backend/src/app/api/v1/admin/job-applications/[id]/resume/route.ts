import { uuid } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { handler, json, notFound } from "@/lib/http";
import { store } from "@/lib/store";

type Context = { params: Promise<{ id: string }> };

/** Returns a download link that expires after two minutes. */
export const GET = handler(async (req: Request, ctx: Context) => {
  const staff = await requireStaff(req, "admin");
  const db = store(staff.scope);
  const row = await db.find("job_applications", "id", uuid((await ctx.params).id));
  if (!row) throw notFound();
  const name = String(row.resume_name);
  return json({ name, url: await db.fileUrl("resumes", String(row.resume_path), name) });
});
