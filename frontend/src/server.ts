import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import compression from 'compression';
import express, { type Request, type Response } from 'express';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');
const apiUrl = new URL(process.env['API_URL'] || 'http://localhost:3001');
const siteUrl = (process.env['SITE_URL'] || 'http://localhost:4000').replace(/\/$/, '');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.disable('x-powered-by');
app.set('trust proxy', Number(process.env['TRUST_PROXY'] ?? 0));
app.use(compression());

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  );
  if (req.path.startsWith('/admin')) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  next();
});

/** Streams a request to the backend, so the browser only ever talks to one origin. */
function forward(req: Request, res: Response, path: string) {
  const send = apiUrl.protocol === 'https:' ? httpsRequest : httpRequest;
  const headers: Record<string, string> = { 'x-forwarded-for': req.ip ?? '' };
  for (const name of ['accept', 'authorization', 'content-type', 'content-length'] as const) {
    const value = req.headers[name];
    if (value) headers[name] = value;
  }
  const upstream = send(new URL(path, apiUrl), { method: req.method, headers }, (reply) => {
    res.status(reply.statusCode ?? 502);
    for (const name of ['content-type', 'content-disposition', 'cache-control'] as const) {
      const value = reply.headers[name];
      if (value) res.setHeader(name, value);
    }
    reply.pipe(res);
  });
  upstream.setTimeout(30_000, () => upstream.destroy(new Error('timeout')));
  upstream.on('error', () => {
    if (res.headersSent) return void res.destroy();
    res
      .status(502)
      .json({ error: { code: 'unavailable', message: 'The service is unavailable. Please try again.' } });
  });
  req.pipe(upstream);
}

app.use('/api', (req, res) => forward(req, res, req.originalUrl));
app.get('/sitemap.xml', (req, res) => forward(req, res, '/api/v1/sitemap'));
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nDisallow: /api\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
});

app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, path) => {
      const hashed = /-[\w-]{8}\.(js|css|woff2)$/.test(path);
      res.setHeader('Cache-Control', hashed ? 'public, max-age=31536000, immutable' : 'public, max-age=3600');
    },
  }),
);

app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache');
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`Site running on http://localhost:${port}`);
  });
}

/** Used by the Angular CLI dev server. */
export const reqHandler = createNodeRequestHandler(app);
