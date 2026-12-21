import { adminResource, publishedAt, statusSchema, uuid } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { ApiError, handler, json, notFound, parse, readJson } from "@/lib/http";
import { store } from "@/lib/store";

type Context = { params: Promise<{ resource: string; id: string }> };

async function setup(req: Request, ctx: Context) {
  const { resource, id } = await ctx.params;
  const r = adminResource(resource);
  const staff = await requireStaff(req, r.adminOnly ? "admin" : undefined);
  return { r, id: uuid(id), db: store(staff.scope) };
}

export const GET = handler(async (req: Request, ctx: Context) => {
  const { r, id, db } = await setup(req, ctx);
  const row = await db.find(r.table, "id", id);
  if (!row) throw notFound();
  return json(row);
});

/** Replace a content record. */
export const PUT = handler(async (req: Request, ctx: Context) => {
  const { r, id, db } = await setup(req, ctx);
  if (!r.schema) throw new ApiError(405, "not_allowed", "Only the status can be changed.");
  const next = parse(r.schema, await readJson(req));
  const current = await db.find(r.table, "id", id);
  if (!current) throw notFound();
  const row = await db.update(r.table, id, {
    ...next,
    ...("status" in next && publishedAt(next.status, current.published_at)),
  });
  if (!row) throw notFound();
  return json(row);
});

/** Change only the status: publish, unpublish, or move a lead or application along. */
export const PATCH = handler(async (req: Request, ctx: Context) => {
  const { r, id, db } = await setup(req, ctx);
  if (!r.statuses) throw new ApiError(405, "not_allowed", "This record has no status.");
  const { status } = parse(statusSchema(r.statuses), await readJson(req, 1000));
  const current = await db.find(r.table, "id", id);
  if (!current) throw notFound();
  const row = await db.update(r.table, id, { status, ...(r.schema && publishedAt(status, current.published_at)) });
  if (!row) throw notFound();
  return json(row);
});

export const DELETE = handler(async (req: Request, ctx: Context) => {
  const { r, id, db } = await setup(req, ctx);
  const row = await db.find(r.table, "id", id);
  if (!row || !(await db.remove(r.table, id))) throw notFound();
  if (r.key === "job-applications") {
    // Staff have no delete policy on resumes, so the file is removed with the service key.
    await store({ as: "service" }).removeFile("resumes", String(row.resume_path));
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
});
