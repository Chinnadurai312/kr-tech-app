import { contentSchemas, type ContentKey } from "@/contracts";

export interface Resource {
  table: string;
  /** Column used for ordering, and whether it is descending. */
  order: [column: string, descending: boolean];
  search: string[];
  publishable: boolean;
  hasPage: boolean;
  /** Markdown columns, sent as `<column>_html` in public detail responses. */
  markdown: string[];
}

const sorted: Resource["order"] = ["sort_order", false];
const page = { publishable: true, hasPage: true };
const block = { publishable: true, hasPage: false, markdown: [] };
const lookup = { publishable: false, hasPage: false, markdown: [] };

export const RESOURCES: Record<ContentKey, Resource> = {
  "service-categories": { table: "service_categories", order: sorted, search: ["title"], ...lookup },
  services: { table: "services", order: sorted, search: ["title", "summary"], ...page, markdown: ["body"] },
  industries: { table: "industries", order: sorted, search: ["title", "summary"], ...page, markdown: ["body"] },
  "case-studies": {
    table: "case_studies",
    order: sorted,
    search: ["title", "summary"],
    ...page,
    markdown: ["challenge", "solution", "outcome"],
  },
  "post-categories": { table: "post_categories", order: sorted, search: ["title"], ...lookup },
  posts: { table: "posts", order: ["published_at", true], search: ["title", "excerpt"], ...page, markdown: ["body"] },
  testimonials: { table: "testimonials", order: sorted, search: ["author_name", "quote"], ...block },
  faqs: { table: "faqs", order: sorted, search: ["question"], ...block },
  jobs: { table: "jobs", order: sorted, search: ["title", "location"], ...page, markdown: ["body"] },
};

export const isContentKey = (key: string): key is ContentKey => Object.hasOwn(contentSchemas, key);
