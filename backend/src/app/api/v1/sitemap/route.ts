import { env } from "@/lib/env";
import { handler, PUBLIC_CACHE } from "@/lib/http";
import { store } from "@/lib/store";
import { xml } from "@/lib/text";

export const dynamic = "force-dynamic";

const STATIC = [
  "/", "/startup-solutions", "/services", "/industries", "/work", "/engagement-models",
  "/about", "/blog", "/careers", "/contact", "/privacy", "/terms",
];
const DYNAMIC = [
  ["services", "/services"],
  ["industries", "/industries"],
  ["case_studies", "/work"],
  ["posts", "/blog"],
  ["jobs", "/careers"],
];

/** Served to visitors as /sitemap.xml by the Angular server. */
export const GET = handler(async () => {
  const db = store({ as: "public" });
  const pages = await Promise.all(
    DYNAMIC.map(async ([table, base]) => {
      const { items } = await db.list(table, { order: ["published_at", true], page: 1, pageSize: 1000 });
      return items.map((r) => ({ path: `${base}/${r.slug}`, modified: String(r.updated_at ?? r.published_at) }));
    }),
  );
  const urls = [...STATIC.map((path) => ({ path, modified: null })), ...pages.flat()].map(
    ({ path, modified }) =>
      `<url><loc>${xml(env().SITE_URL + path)}</loc>${modified ? `<lastmod>${xml(modified)}</lastmod>` : ""}</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": PUBLIC_CACHE } },
  );
});
