# KR Tech Solutions: website

Angular 22, deployed as a static site on Cloudflare Workers. Contains every public page and the admin area. It needs the API from the `kr-tech-backend` repository.

Clone both side by side, using these folder names:

```
git clone https://github.com/Chinnadurai312/kr-tech-backend.git backend
git clone https://github.com/Chinnadurai312/kr-tech-frontend.git frontend
```

Start the backend first (see its README), then:

```
cd frontend
npm install
npm start
```

Open http://localhost:4200. The admin area is at `/admin`.

## Commands

| Command | Purpose |
|---|---|
| `npm run lint`, `npm test`, `npm run build` | Checks that need only this repository |
| `npm run check:contracts` | Confirms the validation rules match `../backend` |
| `npm run sync:contracts` | Copies the validation rules from `../backend` |
| `npm run e2e` | Browser tests. Build both apps and run `npx playwright install chromium` first |
| `npm run serve` | Runs the production build locally with Wrangler (after `npm run build`) |
| `npm run deploy` | Builds and deploys to Cloudflare |

CI runs only the first row, because the others need the backend.

## Deploy

The site deploys to the `kr-tech-app` Worker on Cloudflare (`wrangler.jsonc`). Pages are static files. The small Worker in `worker/index.ts` only forwards `/api/*` and `/sitemap.xml` to the backend and serves `robots.txt`.

Cloudflare Workers Builds settings (Settings → Builds):

- Root directory: `frontend`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

Set `API_URL` (the backend address) under Settings → Variables and Secrets. Until it is set, API calls return 503 and the site shows without menus or content from the backend.

## Before launch

- Replace the `[bracketed]` text in `src/app/pages/legal.ts` and have a lawyer review it.
- Colours and fonts are at the top of `src/styles.css`. The logo is in `src/app/layout/logo.ts` and `public/favicon.svg`.
