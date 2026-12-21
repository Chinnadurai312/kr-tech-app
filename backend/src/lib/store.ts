import { env } from "./env";
import { demoStore } from "./store-demo";
import { supabaseStore } from "./store-supabase";

export type Row = Record<string, unknown> & { id: string | number };

export interface ListOptions {
  eq?: Record<string, string>;
  /** Case-insensitive match on any of these columns. */
  search?: { columns: string[]; term: string };
  /** Case study filters, stored in join tables. */
  service?: string;
  industry?: string;
  order: [column: string, descending: boolean];
  page: number;
  pageSize: number;
}

/**
 * Who the store acts as. In Supabase mode this picks the key or token, so row level
 * security applies to everything except "service".
 */
export type Scope = { as: "public" } | { as: "staff"; token: string } | { as: "service" };

export type Bucket = "media" | "resumes";

export interface Store {
  list(table: string, options: ListOptions): Promise<{ items: Row[]; total: number }>;
  find(table: string, column: string, value: string | number): Promise<Row | null>;
  insert(table: string, row: Record<string, unknown>): Promise<Row>;
  update(table: string, id: string | number, patch: Record<string, unknown>): Promise<Row | null>;
  remove(table: string, id: string): Promise<boolean>;
  rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean>;
  upload(bucket: Bucket, path: string, bytes: Uint8Array, type: string): Promise<void>;
  removeFile(bucket: Bucket, path: string): Promise<void>;
  /** Public URL for media, short-lived signed URL for resumes. */
  fileUrl(bucket: Bucket, path: string, downloadName?: string): Promise<string>;
}

export const store = (scope: Scope): Store => (env().DEMO_MODE ? demoStore(scope) : supabaseStore(scope));
