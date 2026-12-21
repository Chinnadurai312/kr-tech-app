import type { NavItem, ServiceCategory, SiteBootstrap, SiteSettings } from "@/contracts";
import { env } from "@/lib/env";
import { handler, json, PUBLIC_CACHE } from "@/lib/http";
import { store, type ListOptions, type Row } from "@/lib/store";

export const dynamic = "force-dynamic";

const ALL: ListOptions = { order: ["sort_order", false], page: 1, pageSize: 100 };
const nav = (r: Row) =>
  ({ slug: r.slug, title: r.title, summary: r.summary, category_slug: r.category_slug }) as NavItem;

/** Everything the header, footer and forms need, in one request. */
export const GET = handler(async () => {
  const db = store({ as: "public" });
  const [settings, categories, services, industries] = await Promise.all([
    db.find("site_settings", "id", 1),
    db.list("service_categories", ALL),
    db.list("services", ALL),
    db.list("industries", ALL),
  ]);
  if (!settings) throw new Error("site_settings is empty: run `npm run seed`");
  const body: SiteBootstrap = {
    settings: settings as unknown as SiteSettings,
    service_categories: categories.items as unknown as ServiceCategory[],
    services: services.items.map(nav),
    industries: industries.items.map(nav),
    turnstile_site_key: env().TURNSTILE_SITE_KEY ?? null,
  };
  return json(body, { cache: PUBLIC_CACHE });
});
