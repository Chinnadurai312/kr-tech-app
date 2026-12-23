/**
 * Validation rules and types shared by the API and the Angular app.
 * Edit backend/src/contracts.ts, then run `npm run sync:contracts` in frontend/.
 */
import * as z from "zod";

const text = (label: string, max: number, min = 1) =>
  z
    .string()
    .trim()
    .min(min, min > 1 ? `${label} needs at least ${min} characters` : `${label} is required`)
    .max(max, `${label} can be at most ${max} characters`);
const optional = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} can be at most ${max} characters`)
    .nullish()
    .transform((v) => v || null);
const slug = z
  .string()
  .trim()
  .max(100)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");
const httpUrl = z.url({ protocol: /^https?$/, error: "Enter a full web address" }).max(500);
const optionalUrl = z
  .union([httpUrl, z.literal(""), z.null()], "Enter a full web address")
  .optional()
  .transform((v) => v || null);
const email = z.email("Enter a valid email address").max(200);
const phone = z
  .string()
  .trim()
  .regex(/^$|^[+()\d\s.-]{6,30}$/, "Enter a valid phone number")
  .nullish()
  .transform((v) => v || null);
const consent = z.literal(true, "Please accept the privacy policy");

export const CONTENT_STATUSES = ["draft", "published"] as const;
export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "lost"] as const;
export const APPLICATION_STATUSES = ["new", "reviewing", "interview", "hired", "rejected"] as const;
export const BUDGETS = ["Not sure yet", "Under $10k", "$10k to $50k", "$50k to $150k", "Over $150k"] as const;
export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

/* Public forms ------------------------------------------------------------ */

export const leadSchema = z.object({
  name: text("Full name", 120),
  email,
  phone,
  country: optional("Country", 80),
  company: optional("Company", 160),
  service: optional("Service", 120),
  budget: z
    .union([z.enum(BUDGETS), z.literal(""), z.null()])
    .optional()
    .transform((v) => v || null),
  message: text("Message", 4000, 10),
  consent,
  source_page: optional("Source page", 300),
  utm: z.record(z.string().regex(/^utm_[a-z]{1,20}$/), z.string().max(200)).default({}),
});

export const applicationSchema = z.object({
  job_slug: slug,
  name: text("Full name", 120),
  email,
  phone,
  cover_note: optional("Cover note", 4000),
  consent,
});

/* Content ----------------------------------------------------------------- */

const publishable = { status: z.enum(CONTENT_STATUSES).default("draft") };
const sorted = { sort_order: z.coerce.number().int().min(0).max(9999).default(0) };
const seo = { seo_title: optional("SEO title", 70), seo_description: optional("SEO description", 170) };
const topic = {
  slug,
  title: text("Title", 120),
  summary: text("Summary", 300),
  body: z.string().max(50000).default(""),
  highlights: z.array(text("Highlight", 200)).max(12).default([]),
  ...sorted,
  ...publishable,
  ...seo,
};

export const contentSchemas = {
  "service-categories": z.object({ slug, title: text("Title", 80), summary: optional("Summary", 300), ...sorted }),
  services: z.object({ ...topic, category_slug: slug }),
  industries: z.object(topic),
  "case-studies": z.object({
    slug,
    title: text("Title", 160),
    client_label: optional("Client", 120),
    summary: text("Summary", 300),
    challenge: z.string().max(20000).default(""),
    solution: z.string().max(20000).default(""),
    outcome: z.string().max(20000).default(""),
    cover_image_url: optionalUrl,
    service_slugs: z.array(slug).max(20).default([]),
    industry_slugs: z.array(slug).max(20).default([]),
    ...sorted,
    ...publishable,
    ...seo,
  }),
  "post-categories": z.object({ slug, title: text("Title", 80), ...sorted }),
  posts: z.object({
    slug,
    title: text("Title", 160),
    category_slug: slug,
    excerpt: text("Excerpt", 300),
    body: z.string().max(100000).default(""),
    author_name: text("Author", 120),
    cover_image_url: optionalUrl,
    ...publishable,
    ...seo,
  }),
  testimonials: z.object({
    quote: text("Quote", 800),
    author_name: text("Name", 120),
    author_role: optional("Role", 120),
    company: optional("Company", 120),
    ...sorted,
    ...publishable,
  }),
  faqs: z.object({ question: text("Question", 200), answer: text("Answer", 2000), ...sorted, ...publishable }),
  jobs: z.object({
    slug,
    title: text("Title", 120),
    location: text("Location", 120),
    employment_type: z.enum(EMPLOYMENT_TYPES),
    summary: text("Summary", 300),
    body: z.string().max(50000).default(""),
    ...sorted,
    ...publishable,
    ...seo,
  }),
} as const;

export const settingsSchema = z.object({
  company_name: text("Company name", 120),
  tagline: z.string().trim().max(160).default(""),
  description: z.string().trim().max(400).default(""),
  phone: optional("Phone", 40),
  sales_email: optional("Sales email", 200),
  careers_email: optional("Careers email", 200),
  locations: z
    .array(z.object({ label: text("Name", 80), address: z.string().trim().max(300) }))
    .max(10)
    .default([]),
  social_links: z.array(z.object({ label: text("Name", 40), url: httpUrl })).max(10).default([]),
  statistics: z.array(z.object({ value: text("Value", 20), label: text("Label", 60) })).max(5).default([]),
});

export const noteSchema = z.object({ body: text("Note", 4000) });

/* Types ------------------------------------------------------------------- */

export type ContentKey = keyof typeof contentSchemas;
type Row<K extends ContentKey> = z.output<(typeof contentSchemas)[K]> & {
  id: string;
  published_at?: string | null;
  updated_at?: string;
};

export type LeadInput = z.input<typeof leadSchema>;
export type ServiceCategory = Row<"service-categories">;
export type Service = Row<"services"> & { body_html?: string };
export type Industry = Row<"industries"> & { body_html?: string };
export type CaseStudy = Row<"case-studies"> & {
  challenge_html?: string;
  solution_html?: string;
  outcome_html?: string;
};
export type PostCategory = Row<"post-categories">;
export type Post = Row<"posts"> & { body_html?: string };
export type Testimonial = Row<"testimonials">;
export type Faq = Row<"faqs">;
export type Job = Row<"jobs"> & { body_html?: string };
export type SiteSettings = z.output<typeof settingsSchema>;
export type NavItem = { slug: string; title: string; summary: string; category_slug?: string };

export interface SiteBootstrap {
  settings: SiteSettings;
  service_categories: ServiceCategory[];
  services: NavItem[];
  industries: NavItem[];
  turnstile_site_key: string | null;
}
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}
export interface ApiErrorBody {
  error: { code: string; message: string; fields?: Record<string, string> };
}
