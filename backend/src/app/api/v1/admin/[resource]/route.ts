import { adminResource, publishedAt } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { ApiError, handler, json, paging, parse, readJson } from "@/lib/http";
import { store } from "@/lib/store";

type Context = { params: Promise<{ resource: string }> };

export const GET = handler(async (req: Request, ctx: Context) => {
  const r = adminResource((await ctx.params).resource);
  const staff = await requireStaff(req, r.adminOnly ? "admin" : undefined);
  const params = new URL(req.url).searchParams;
  const { page, pageSize } = paging(params);
  const status = params.get("status");
  const term = params.get("search")?.slice(0, 100);
  const result = await store(staff.scope).list(r.table, {
    order: r.order,
    page,
    pageSize,
    ...(status && r.statuses?.includes(status) && { eq: { status } }),
    ...(term && { search: { columns: r.search, term } }),
  });
  return json({ ...result, page, page_size: pageSize });
});

export const POST = handler(async (req: Request, ctx: Context) => {
  const r = adminResource((await ctx.params).resource);
  const staff = await requireStaff(req, r.adminOnly ? "admin" : undefined);
  if (!r.schema) throw new ApiError(405, "not_allowed", "These records come from the public forms.");
  const row = parse(r.schema, await readJson(req));
  const created = await store(staff.scope).insert(r.table, {
    ...row,
    ...("status" in row && publishedAt(row.status)),
  });
  return json(created, { status: 201 });
});
