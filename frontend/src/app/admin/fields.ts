import {
  APPLICATION_STATUSES,
  CONTENT_STATUSES,
  type ContentKey,
  EMPLOYMENT_TYPES,
  LEAD_STATUSES,
} from '../contracts';

export interface Field {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'markdown' | 'number' | 'select' | 'checks' | 'lines' | 'pairs' | 'image';
  help?: string;
  options?: readonly string[];
  /** Load options (slug and title) from this resource. */
  from?: ContentKey;
  /** Property names for "pairs", which are typed as "first | second", one per line. */
  pair?: [string, string];
}

const title: Field = { key: 'title', label: 'Title', type: 'text' };
const slug: Field = { key: 'slug', label: 'Web address name (slug)', type: 'text', help: 'Lowercase words joined by hyphens. Changing it breaks existing links.' };
const summary: Field = { key: 'summary', label: 'Summary', type: 'textarea' };
const body: Field = { key: 'body', label: 'Body', type: 'markdown' };
const highlights: Field = { key: 'highlights', label: 'Highlights', type: 'lines', help: 'One per line' };
const cover: Field = { key: 'cover_image_url', label: 'Cover image', type: 'image', help: 'JPEG, PNG or WebP, up to 3 MB' };
const order: Field = { key: 'sort_order', label: 'Order', type: 'number', help: 'Lower numbers come first' };
const status: Field = { key: 'status', label: 'Status', type: 'select', options: CONTENT_STATUSES };
const seo: Field[] = [
  { key: 'seo_title', label: 'SEO title (optional)', type: 'text', help: 'Up to 70 characters. Uses the title when empty.' },
  { key: 'seo_description', label: 'SEO description (optional)', type: 'textarea', help: 'Up to 170 characters' },
];

export interface ContentType {
  label: string;
  singular: string;
  /** Field shown in lists. */
  name: string;
  /** Public path, when each record has its own page. */
  path?: string;
  fields: Field[];
}

export const CONTENT: Record<ContentKey, ContentType> = {
  services: { label: 'Services', singular: 'service', name: 'title', path: '/services', fields: [title, slug, { key: 'category_slug', label: 'Category', type: 'select', from: 'service-categories' }, summary, highlights, body, order, status, ...seo] },
  industries: { label: 'Industries', singular: 'industry', name: 'title', path: '/industries', fields: [title, slug, summary, highlights, body, order, status, ...seo] },
  'case-studies': {
    label: 'Case studies', singular: 'case study', name: 'title', path: '/work',
    fields: [
      title, slug, { key: 'client_label', label: 'Client (optional)', type: 'text' }, summary, cover,
      { key: 'challenge', label: 'The challenge', type: 'markdown' },
      { key: 'solution', label: 'What we did', type: 'markdown' },
      { key: 'outcome', label: 'The outcome', type: 'markdown' },
      { key: 'service_slugs', label: 'Services', type: 'checks', from: 'services' },
      { key: 'industry_slugs', label: 'Industries', type: 'checks', from: 'industries' },
      order, status, ...seo,
    ],
  },
  posts: { label: 'Blog posts', singular: 'post', name: 'title', path: '/blog', fields: [title, slug, { key: 'category_slug', label: 'Category', type: 'select', from: 'post-categories' }, { key: 'excerpt', label: 'Excerpt', type: 'textarea' }, { key: 'author_name', label: 'Author', type: 'text' }, cover, body, status, ...seo] },
  testimonials: { label: 'Testimonials', singular: 'testimonial', name: 'author_name', fields: [{ key: 'quote', label: 'Quote', type: 'textarea' }, { key: 'author_name', label: 'Name', type: 'text' }, { key: 'author_role', label: 'Role (optional)', type: 'text' }, { key: 'company', label: 'Company (optional)', type: 'text' }, order, status] },
  faqs: { label: 'FAQs', singular: 'question', name: 'question', fields: [{ key: 'question', label: 'Question', type: 'text' }, { key: 'answer', label: 'Answer', type: 'textarea' }, order, status] },
  jobs: { label: 'Jobs', singular: 'job', name: 'title', path: '/careers', fields: [title, slug, { key: 'location', label: 'Location', type: 'text' }, { key: 'employment_type', label: 'Employment type', type: 'select', options: EMPLOYMENT_TYPES }, summary, body, order, status, ...seo] },
  'service-categories': { label: 'Service categories', singular: 'category', name: 'title', fields: [title, slug, summary, order] },
  'post-categories': { label: 'Blog categories', singular: 'category', name: 'title', fields: [title, slug, order] },
};

export const SETTINGS_FIELDS: Field[] = [
  { key: 'company_name', label: 'Company name', type: 'text' },
  { key: 'tagline', label: 'Tagline', type: 'text', help: 'The main heading on the home page' },
  { key: 'description', label: 'Short description', type: 'textarea' },
  { key: 'phone', label: 'Phone', type: 'text' },
  { key: 'sales_email', label: 'Sales email', type: 'text' },
  { key: 'careers_email', label: 'Careers email', type: 'text' },
  { key: 'locations', label: 'Locations', type: 'pairs', pair: ['label', 'address'], help: 'One per line: Name | Address' },
  { key: 'social_links', label: 'Social links', type: 'pairs', pair: ['label', 'url'], help: 'One per line: LinkedIn | https://…' },
  { key: 'statistics', label: 'Statistics', type: 'pairs', pair: ['value', 'label'], help: 'Up to five, one per line: 40+ | projects delivered. Hidden when empty.' },
];

export type SubmissionKind = 'leads' | 'job-applications';

export const SUBMISSIONS: Record<SubmissionKind, { label: string; path: string; statuses: readonly string[]; column: string; details: [key: string, label: string][] }> = {
  leads: {
    label: 'Leads', path: '/admin/leads', statuses: LEAD_STATUSES, column: 'company',
    details: [['email', 'Email'], ['phone', 'Phone'], ['company', 'Company'], ['country', 'Country'], ['service', 'Service'], ['budget', 'Budget'], ['message', 'Message'], ['source_page', 'Sent from'], ['campaign', 'Campaign']],
  },
  'job-applications': {
    label: 'Applications', path: '/admin/applications', statuses: APPLICATION_STATUSES, column: 'job_title',
    details: [['job_title', 'Role'], ['email', 'Email'], ['phone', 'Phone'], ['cover_note', 'Note']],
  },
};

export const slugify = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100);
