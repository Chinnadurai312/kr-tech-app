# KR Tech Solutions website

| Folder | What it is |
|---|---|
| `frontend/` | Angular 22 with server rendering. Every page, including the admin area. |
| `backend/` | Next.js 16 JSON API, plus the Supabase migration and seed content. |

The browser talks only to the Angular server, which forwards `/api` to the backend. Requires Node 22.22.3+, 24.15+ or 26.

## Run it now, without Supabase

Demo mode keeps data in memory and loses it on restart. Never deploy it.

1. In `backend/`, create `.env.local` with:

   ```
   DEMO_MODE=true
   DEMO_ADMIN_PASSWORD=krtech-demo
   ```

2. Start each app in its own terminal:

   ```
   cd backend
   npm install
   npm run dev
   ```

   ```
   cd frontend
   npm install
   npm start
   ```

3. Open http://localhost:4200. The admin area is at http://localhost:4200/admin. Sign in as `admin@krtech.demo` or `editor@krtech.demo` with the password above.

## Connect Supabase

1. Create a Supabase project. Turn off public sign-ups under Authentication.
2. Apply the migration from `backend/`:

   ```
   npx supabase init
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```

   Or paste `supabase/migrations/20261221000000_init.sql` into the SQL editor.
3. Copy `.env.example` to `.env.local`, set `DEMO_MODE=false` and fill in the Supabase values.
4. Add the starting content with `npm run seed`. It is safe to repeat and never overwrites your edits.
5. Create the first admin: add a user under Authentication > Users, then run this in the SQL editor:

   ```sql
   insert into public.profiles (id, role)
   select id, 'admin' from auth.users where email = 'YOUR_EMAIL';
   ```

   Add later staff the same way, with the role `admin` or `editor`. An account without a profile has no access.

Editors manage content. Admins also see leads, applications and site settings.

## Checks

| Command | `backend/` | `frontend/` |
|---|---|---|
| `npm run lint` | yes | yes |
| `npm run typecheck` | yes | part of `npm run build` |
| `npm test` | API and database security rules | forms, analytics consent, SEO, admin helpers |
| `npm run build` | yes | yes |
| `npm run e2e` | | browser tests against both production builds |

Before `npm run e2e`, build both apps and run `npx playwright install chromium`. To use an installed browser instead, set `PW_CHANNEL` to `msedge` or `chrome`.

Validation rules live in `backend/src/contracts.ts`. After changing them, run `npm run sync:contracts` in `frontend/`.

## Before launch

- **Placeholders.** In `/admin/settings`: phone, emails, office address, social links, statistics. In `frontend/src/app/pages/legal.ts`: company registration details, privacy contact, data retention, providers, liability and governing law. Have a lawyer review both legal pages.
- **Drafts.** Replace the placeholder case study, testimonial and job, or delete them. They are not public.
- **Copy to confirm.** The commitments, engagement models, FAQs, services and articles were written for this site. Check that they match what you offer.
- **Brand.** Colours and fonts are at the top of `frontend/src/styles.css`. The logo is in `frontend/src/app/layout/logo.ts` and `frontend/public/favicon.svg`.
- **Accounts.** Cloudflare Turnstile is required in production. Resend is needed for email; without it, leads are saved but nobody is notified.

## Deploy

Both apps are Node servers. Settings are described in each `.env.example`.

- Backend: `npm run build`, then `npm start` (port 3001). Keep it private if you can, reachable only from the frontend server.
- Frontend: `npm run build`, then `npm run serve` (port 4000). Set `API_URL`, `SITE_URL` and `NG_ALLOWED_HOSTS`.
- Set `TRUST_PROXY` to the number of proxies in front of the frontend. If it is wrong, form rate limits apply to the proxy instead of each visitor.
- Resumes can be 5 MB. Some serverless hosts allow smaller requests, so use a host that accepts at least 6 MB.

## Decisions

- **No shared package.** With two standalone folders, the frontend keeps a copy of the validation rules. CI fails if the copies differ.
- **No prerendered pages.** The header and footer show editable content, so all public pages are rendered on request.
- **Analytics.** No tool is connected. Provide `ANALYTICS_PROVIDER` in `app.config.ts` to add one; the consent banner then appears.
- **Database types.** Rows are typed from the validation rules. Once a project is linked, `npx supabase gen types typescript --linked` can generate full types.
