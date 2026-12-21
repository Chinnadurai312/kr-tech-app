# KR Tech Solutions: API

Next.js 16 JSON API with the Supabase migration and seed content. The pages are in the `kr-tech-frontend` repository.

## Run it without Supabase

Demo mode keeps data in memory and loses it on restart. Never deploy it. Create `.env.local` with:

```
DEMO_MODE=true
DEMO_ADMIN_PASSWORD=choose-a-password
```

Then run `npm install` and `npm run dev`. The API listens on port 3001. Sign in to the admin area as `admin@krtech.demo` or `editor@krtech.demo` with that password.

## Connect Supabase

1. Create a Supabase project. Turn off public sign-ups under Authentication.
2. Apply the migration:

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

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. The tests include the database access rules, run on an in-process Postgres.

Validation rules live in `src/contracts.ts`. After changing them, run `npm run sync:contracts` in the frontend.

## Deploy

Run `npm run build`, then `npm start`. Production requires Supabase and Cloudflare Turnstile. Without Resend, leads are saved but no email is sent. See `.env.example`. Use a host that accepts requests of at least 6 MB, for resumes.
