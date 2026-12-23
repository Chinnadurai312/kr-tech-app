# KR Tech Solutions: website

Angular 22 with server rendering. Contains every public page and the admin area. It needs the API from the `kr-tech-backend` repository.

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
| `npm run serve` | Runs the production build on port 4000 |

CI runs only the first row, because the others need the backend.

## Deploy

Run `npm run build`, then `npm run serve`. Set the variables in `.env.example`, including `API_URL`, `SITE_URL`, `NG_ALLOWED_HOSTS` and `TRUST_PROXY`.

## Before launch

- Replace the `[bracketed]` text in `src/app/pages/legal.ts` and have a lawyer review it.
- Colours and fonts are at the top of `src/styles.css`. The logo is in `src/app/layout/logo.ts` and `public/favicon.svg`.
