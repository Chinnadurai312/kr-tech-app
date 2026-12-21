# Build the KR Tech Solutions website

Build a production-ready marketing website, with a small admin area, for **KR Tech Solutions**, an IT services company that helps startups and growing businesses design, build and scale digital products.

The site has one main job: turn visitors into consultation requests. Its second job is to let staff manage content and leads without a developer.

## 1. Company facts

Fill these in before starting. Where a value is still in `[brackets]`, use a clearly marked placeholder, keep it in one config or seed file, and list it in the README. Never invent a value.

- Tagline: [tagline]
- Years in business / projects delivered / team size: [numbers]
- Office locations: [city, country]
- Phone, sales email, careers email: [details]
- Domain: [domain]
- Social links: [links]
- Logo and brand colours: [files / hex values, or "none yet"]
- Real testimonials, case studies, client logos, certifications: [list, or "none yet"]

## 2. Reference site

Structure reference: https://mobisoftinfotech.com/startup-it-solutions-services

Use it for information architecture and section flow only. Do not copy its text, images, logo, statistics, testimonials, case studies, awards or code. All copy and visuals must be original to KR Tech Solutions.

## 3. Stack and architecture

| Layer | Technology |
|---|---|
| Front end (`apps/web`) | Angular 22, SSR and hydration, Tailwind CSS |
| Backend (`apps/api`) | Next.js 16, App Router, Route Handlers only |
| Database, auth, files | Supabase: Postgres, Auth, Storage |
| Shared (`packages/shared`) | Zod schemas and the TypeScript types inferred from them |
| Tooling | pnpm workspaces, ESLint, Prettier, Vitest, Playwright |

Use Node 24 LTS (24.15 or later). Angular 22 needs TypeScript 6.0.x, so pin that across the workspace.

Rules that keep the two frameworks from overlapping:

- Angular renders every page, public and admin. Next.js is a JSON API and renders no user-facing UI.
- Angular reads and writes all data through the Next.js API. The only thing it uses Supabase for directly is staff sign-in and session refresh, with the publishable key.
- Admin requests send the Supabase access token as a bearer token. The API verifies the token and the user's role on every admin request. Angular route guards are for user experience, not security.
- The Supabase secret key exists only in the API's server environment.
- In production, serve the API under the same domain at `/api` through a rewrite or reverse proxy. In development, use Angular's dev proxy. If the origins must differ, allow only the known web origin in CORS.

Angular conventions: standalone components, signals, `inject()`, built-in control flow (`@if`, `@for`, `@defer`), OnPush-compatible zoneless components, lazy-loaded routes, typed forms, `NgOptimizedImage`, strict TypeScript.

## 4. Pages

Public:

- `/` Home
- `/startup-solutions` main landing page, detailed in section 5
- `/services` and `/services/:slug`
- `/industries` and `/industries/:slug`
- `/work` and `/work/:slug` case studies, filterable by industry and service
- `/engagement-models`
- `/about`
- `/blog` and `/blog/:slug`, with categories and pagination
- `/careers` and `/careers/:slug`, with an application form
- `/contact`
- `/privacy`, `/terms`, and a 404 page that returns a real 404 status

Admin, under `/admin`, client-rendered and `noindex`:

- Sign in
- Leads: list, search, filter by status, detail view, internal notes, status change, CSV export
- Job applications: list, detail, resume download, status change
- Create, edit, publish and unpublish: services, industries, case studies, blog posts, testimonials, FAQs, jobs
- Site settings: contact details, social links, statistics

The Home page is a shorter version of the landing page: hero, services overview, industries, featured work, why KR Tech, latest posts, contact call to action.

### Navigation

- Sticky header: logo, Services (mega menu), Industries (dropdown), Startup Solutions, Work, Company (About, Engagement Models, Careers, Blog), and a "Free Consultation" button.
- On mobile, a full-height drawer with expandable groups.
- Menus work with keyboard and touch, not only hover.
- Footer: services, industries, company links, contact details and locations, social links, legal links.

### Starting services

- **Build:** Custom Software Development, Web Development, Mobile App Development, MVP Development, UI/UX Design
- **Platform:** Cloud Services, DevOps, Data Engineering, Test Automation
- **Intelligence:** AI Consulting and Integration, Chatbots and Automation
- **Advise and support:** IT Consulting, Cybersecurity, Team Augmentation, Maintenance and Support

### Starting industries

Healthcare, Retail and E-commerce, Logistics and Transportation, Education, Manufacturing, High Tech and Startups.

## 5. Startup Solutions landing page

Sections in this order:

1. **Hero:** headline, one-sentence value proposition, "Free Consultation" and "See Our Work" buttons.
2. **Introduction:** who KR Tech is and its working values, as six short points.
3. **Statistics strip:** up to five figures from site settings. Hide the strip when none are set.
4. **What clients can count on:** eight concise commitments.
5. **Support by stage:** Seed, Expansion and Scale, each with its typical needs and how KR Tech helps.
6. **Services by category:** the four groups above, linking to detail pages.
7. **Featured work:** up to four case studies. Hide when none are published.
8. **Testimonials:** hide when none are published.
9. **How we work:** discovery, design, build in short iterations, test, launch, support.
10. **Engagement models:** Dedicated Team, Fixed Scope, Hybrid Onsite and Offshore, Build-Operate-Transfer, each with a "best for" line.
11. **FAQ:** at least five questions in an accessible accordion.
12. **Related services and latest articles.**
13. **Contact form** with contact details beside it.

Repeat the consultation call to action after sections 5 and 10. Every button must have a real destination.

## 6. Design

- Look: confident, modern and clear, suited to a technology partner that founders would trust. Avoid stock-template looks: no generic purple gradients, no wall of identical icon cards, no decorative blobs.
- If no brand colours are given, propose a palette and type pairing, explain it in two or three sentences, and define it once as design tokens.
- Vary section layouts so the long landing page has rhythm. Use cards only where items are really parallel.
- Use subtle motion only, and respect `prefers-reduced-motion`.
- Design mobile first and check at 360, 768, 1024 and 1440 px.
- Write specific, plain copy. Avoid filler such as "cutting-edge solutions" and "digital transformation journey".
- Provide loading, empty, error and success states for everything that loads or submits data.

## 7. Database

Manage the schema with Supabase CLI migrations in `supabase/migrations`, plus a repeatable seed script. Generate TypeScript types from the schema.

Tables:

- `profiles`: linked to `auth.users`, with role `admin` or `editor`
- `service_categories`, `services`, `industries`
- `case_studies`, with join tables to services and industries
- `posts`, `post_categories`
- `testimonials`, `faqs`
- `jobs`, `job_applications`
- `leads`, `lead_notes`
- `site_settings`

Requirements:

- UUID primary keys, `created_at` and `updated_at`, foreign keys, and indexes on slugs, statuses and foreign keys.
- Content tables have a unique `slug` where they have a page, `status` (`draft` or `published`), `published_at`, `sort_order` where order matters, and SEO title and description.
- `leads`: name, email, phone, country, company, service of interest, budget range, message, consent timestamp, source page, UTM values, and status (`new`, `contacted`, `qualified`, `won`, `lost`).
- Enable Row Level Security on every table. The public can read only published content and has no access to leads, notes, applications or profiles. Editors manage content. Admins manage everything.
- Users cannot change their own role. Public sign-up is off. Document how to create the first admin.
- Storage: a public `media` bucket and a private `resumes` bucket read through short-lived signed URLs.

## 8. API

Public, under `/api/v1`:

- `GET` lists and detail by slug for services, industries, case studies, posts and jobs
- `GET` testimonials, FAQs and site settings
- `POST /leads`
- `POST /job-applications`, with a PDF or DOCX resume up to 5 MB. Check the file's content as well as its extension. Send it by signed upload if the host's request size limit is lower than that.

Admin, under `/api/v1/admin`: endpoints for everything in the admin area.

Requirements:

- Validate every input with the shared Zod schemas. Angular forms follow the same rules.
- Return one consistent error format with correct HTTP status codes, and never expose internal errors.
- Paginate lists. Set cache headers on public reads and `no-store` on admin responses.
- Protect public forms with a honeypot, Cloudflare Turnstile verified on the server, and rate limiting that works across serverless instances.
- Save a lead before sending email. Then notify sales and send the visitor a confirmation. An email failure must be logged and must not lose the lead or fail the request.
- Put email behind a small interface, using Resend by default. In development without a key, log the email instead.
- Sanitise rich text and Markdown before rendering. Escape CSV cells that could run as spreadsheet formulas.
- Keep personal data out of logs.

## 9. Contact form

- Required: full name, work email, message, privacy consent.
- Optional: phone, country, company, service of interest, budget range.
- Show inline errors linked to their fields, prevent double submission, keep the entered values if a request fails, and show a clear success message.

## 10. SEO, performance, accessibility

- Prerender static pages. Server-render content pages so published changes appear without a rebuild.
- Each page has a unique title, description, canonical URL and Open Graph tags.
- Add JSON-LD for Organization, Service, BlogPosting, JobPosting, FAQPage and BreadcrumbList where the visible content supports it.
- Generate `sitemap.xml` from published content, plus `robots.txt`.
- Targets on a production build: Lighthouse mobile 90 or higher for Performance, and 95 or higher for Accessibility, Best Practices and SEO. LCP under 2.5 s, CLS under 0.1.
- Meet WCAG 2.2 AA: semantic landmarks, visible focus, skip link, sufficient contrast, complete keyboard use.
- Add an analytics interface with events for consultation clicks and form submissions. Load no tracking until the visitor consents.

## 11. How to work

Work in phases. At the end of each one, run lint, type-check, tests and builds, fix what fails, and give a short status before continuing.

1. Workspace, tooling, environment validation, `.env.example` files
2. Database migrations, RLS policies, seed data
3. API with tests
4. Design tokens, shared components, header and footer
5. Landing page and contact form, working from browser to database
6. Remaining public pages
7. Admin area
8. SEO, accessibility, performance, end-to-end tests
9. Deployment configuration, CI workflow, README

Check current official documentation for Angular 22, Next.js 16 and Supabase instead of relying on memory. Make sensible choices on small matters and note them in the README. Ask only when a decision is expensive to reverse. Do not deploy or create paid resources without approval.

## 12. Done when

- A new developer can run the site locally by following the README.
- Lint, type-check, unit tests, end-to-end tests and both production builds pass.
- Tests prove that anonymous users cannot read leads, applications or drafts, and that editors cannot perform admin-only actions.
- End-to-end tests cover: submitting a lead and seeing it in admin, publishing a post and seeing it on the site, applying for a job, and using the mobile menu.
- No secret appears in the Angular bundle.
- There are no dead links, lorem ipsum or invented claims. Remaining placeholders are listed in the README.
- The final report states what was built, the actual test and Lighthouse results, and anything unfinished.
