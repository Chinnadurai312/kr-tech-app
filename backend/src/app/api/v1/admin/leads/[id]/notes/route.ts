import { noteSchema } from "@/contracts";
import { uuid } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { handler, json, notFound, parse, readJson } from "@/lib/http";
import { store } from "@/lib/store";

type Context = { params: Promise<{ id: string }> };

export const GET = handler(async (req: Request, ctx: Context) => {
  const staff = await requireStaff(req, "admin");
  const lead_id = uuid((await ctx.params).id);
  const { items } = await store(staff.scope).list("lead_notes", {
    eq: { lead_id },
    order: ["created_at", true],
    page: 1,
    pageSize: 200,
  });
  return json({ items });
});

export const POST = handler(async (req: Request, ctx: Context) => {
  const staff = await requireStaff(req, "admin");
  const lead_id = uuid((await ctx.params).id);
  const { body } = parse(noteSchema, await readJson(req, 10_000));
  const db = store(staff.scope);
  if (!(await db.find("leads", "id", lead_id))) throw notFound();
  const note = await db.insert("lead_notes", { lead_id, body, author_id: staff.id, author_email: staff.email });
  return json(note, { status: 201 });
});
