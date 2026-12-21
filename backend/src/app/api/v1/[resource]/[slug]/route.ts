import { handler, json, notFound, PUBLIC_CACHE } from "@/lib/http";
import { isContentKey, RESOURCES } from "@/lib/resources";
import { store } from "@/lib/store";
import { markdown } from "@/lib/text";

type Context = { params: Promise<{ resource: string; slug: string }> };

export const GET = handler(async (_req: Request, ctx: Context) => {
  const { resource, slug } = await ctx.params;
  if (!isContentKey(resource) || !RESOURCES[resource].hasPage) throw notFound();
  const row = await store({ as: "public" }).find(RESOURCES[resource].table, "slug", slug);
  if (!row) throw notFound();
  for (const column of RESOURCES[resource].markdown) {
    row[`${column}_html`] = markdown(String(row[column] ?? ""));
    delete row[column];
  }
  return json(row, { cache: PUBLIC_CACHE });
});
