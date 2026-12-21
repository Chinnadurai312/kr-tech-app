import { z } from "zod";
import {
  APPLICATION_STATUSES,
  CONTENT_STATUSES,
  contentSchemas,
  LEAD_STATUSES,
  type ContentKey,
} from "@/contracts";
import { notFound } from "./http";
import { isContentKey, RESOURCES, type Resource } from "./resources";

type AdminResource = Pick<Resource, "table" | "order" | "search"> & {
  key: string;
  statuses: readonly string[] | null;
  /** Validates a full content record. Null for submissions, which staff cannot create or rewrite. */
  schema: (typeof contentSchemas)[ContentKey] | null;
  adminOnly: boolean;
};

const submissions = { order: ["created_at", true] as Resource["order"], schema: null, adminOnly: true };

export function adminResource(key: string): AdminResource {
  if (key === "leads") {
    return { key, table: "leads", search: ["name", "email", "company"], statuses: LEAD_STATUSES, ...submissions };
  }
  if (key === "job-applications") {
    const search = ["name", "email", "job_title"];
    return { key, table: "job_applications", search, statuses: APPLICATION_STATUSES, ...submissions };
  }
  if (!isContentKey(key)) throw notFound();
  const { table, order, search, publishable } = RESOURCES[key];
  const statuses = publishable ? CONTENT_STATUSES : null;
  return { key, table, order, search, statuses, schema: contentSchemas[key], adminOnly: false };
}

export const statusSchema = (statuses: readonly string[]) =>
  z.strictObject({ status: z.enum(statuses as [string, ...string[]]) });

/** Set the publish date the first time something goes live and keep it afterwards. */
export const publishedAt = (status: unknown, current?: unknown) =>
  status === "published" && !current ? { published_at: new Date().toISOString() } : {};

export const uuid = (value: string) => {
  if (!z.guid().safeParse(value).success) throw notFound();
  return value;
};
