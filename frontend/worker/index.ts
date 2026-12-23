/**
 * Cloudflare Worker in front of the static site. Pages and files come straight from the
 * static assets; this code only runs for the paths in `run_worker_first` (wrangler.jsonc).
 * It forwards API calls to the backend, so the browser only ever talks to one origin.
 */
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Address of the backend, set in the Cloudflare dashboard (Settings → Variables). */
  API_URL?: string;
}

const unavailable = () =>
  Response.json(
    { error: { code: 'unavailable', message: 'The service is unavailable. Please try again.' } },
    { status: 503 },
  );

async function forward(request: Request, env: Env, path: string) {
  if (!env.API_URL) return unavailable();
  const headers = new Headers({ 'x-forwarded-for': request.headers.get('cf-connecting-ip') ?? '' });
  for (const name of ['accept', 'authorization', 'content-type']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const hasBody = !['GET', 'HEAD'].includes(request.method);
  try {
    const reply = await fetch(new URL(path, env.API_URL), {
      method: request.method,
      headers,
      body: hasBody ? request.body : undefined,
      signal: AbortSignal.timeout(30_000),
    });
    const out = new Headers();
    for (const name of ['content-type', 'content-disposition', 'cache-control']) {
      const value = reply.headers.get(name);
      if (value) out.set(name, value);
    }
    return new Response(reply.body, { status: reply.status, headers: out });
  } catch {
    return unavailable();
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return forward(request, env, url.pathname + url.search);
    if (url.pathname === '/sitemap.xml') return forward(request, env, '/api/v1/sitemap');
    if (url.pathname === '/robots.txt') {
      return new Response(
        `User-agent: *\nDisallow: /admin\nDisallow: /api\n\nSitemap: ${url.origin}/sitemap.xml\n`,
        { headers: { 'content-type': 'text/plain; charset=utf-8' } },
      );
    }
    return env.ASSETS.fetch(request);
  },
};
