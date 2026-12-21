import { handler, json, notFound, paging, PUBLIC_CACHE } from "@/lib/http";
import { isContentKey, RESOURCES } from "@/lib/resources";
import { store } from "@/lib/store";

type Context = { params: Promise<{ resource: string }> };

/** GET /api/v1/{services|industries|case-studies|posts|jobs|testimonials|faqs|...} */
export const GET = handler(async (req: Request, ctx: Context) => {
  const { resource } = await ctx.params;
  if (!isContentKey(resource)) throw notFound();
  const { table, order, markdown } = RESOURCES[resource];
  const params = new URL(req.url).searchParams;
  const { page, pageSize } = paging(params);
  const category = params.get("category");

  const { items, total } = await store({ as: "public" }).list(table, {
    order,
    page,
    pageSize,
    ...(category && ["services", "posts"].includes(resource) && { eq: { category_slug: category } }),
    ...(resource === "case-studies" && {
      service: params.get("service") ?? undefined,
      industry: params.get("industry") ?? undefined,
    }),
  });
  // Long text belongs to the detail response.
  for (const item of items) for (const column of markdown) delete item[column];
  return json({ items, total, page, page_size: pageSize }, { cache: PUBLIC_CACHE });
});
