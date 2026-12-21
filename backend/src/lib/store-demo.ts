import { randomUUID } from "node:crypto";
import { seed } from "@/seed/content";
import { ApiError } from "./http";
import type { Row, Scope, Store } from "./store";

/** In-memory data for DEMO_MODE and tests. It mirrors the visibility rules in the database. */
interface DemoState {
  tables: Record<string, Row[]>;
  files: Map<string, { bytes: Uint8Array; type: string }>;
  limits: Map<string, { hits: number; expires: number }>;
}

const PRIVATE_TABLES = new Set(["leads", "lead_notes", "job_applications", "profiles"]);
const holder = globalThis as typeof globalThis & { __krtechDemo?: DemoState };

const state = (): DemoState =>
  (holder.__krtechDemo ??= {
    tables: structuredClone(seed) as unknown as Record<string, Row[]>,
    files: new Map(),
    limits: new Map(),
  });

export const resetDemo = () => void delete holder.__krtechDemo;

export function demoStore(scope: Scope): Store {
  const db = state();

  const rows = (table: string) => {
    if (scope.as === "public" && PRIVATE_TABLES.has(table)) throw new Error("private table");
    return (db.tables[table] ??= []);
  };
  const visible = (table: string) =>
    rows(table).filter(
      (r) =>
        scope.as !== "public" ||
        !("status" in r) ||
        (r.status === "published" && !!r.published_at && String(r.published_at) <= new Date().toISOString()),
    );
  const uniqueSlug = (table: string, slug: unknown, id?: string | number) => {
    if (slug && rows(table).some((r) => r.slug === slug && r.id !== id)) {
      throw new ApiError(409, "conflict", "That slug is already in use.", { slug: "Already in use" });
    }
  };

  return {
    async list(table, o) {
      const term = o.search?.term.trim().toLowerCase();
      const [column, descending] = o.order;
      const found = visible(table)
        .filter((r) => Object.entries(o.eq ?? {}).every(([k, v]) => String(r[k]) === v))
        .filter((r) => !o.service || (r.service_slugs as string[]).includes(o.service))
        .filter((r) => !o.industry || (r.industry_slugs as string[]).includes(o.industry))
        .filter((r) => !term || o.search!.columns.some((c) => String(r[c] ?? "").toLowerCase().includes(term)))
        .sort((a, b) => {
          const [x, y] = [a[column] ?? "", b[column] ?? ""] as [string, string];
          return (x < y ? -1 : x > y ? 1 : 0) * (descending ? -1 : 1);
        });
      const from = (o.page - 1) * o.pageSize;
      return { items: structuredClone(found.slice(from, from + o.pageSize)), total: found.length };
    },
    async find(table, column, value) {
      return structuredClone(visible(table).find((r) => r[column] === value) ?? null);
    },
    async insert(table, row) {
      uniqueSlug(table, row.slug);
      const now = new Date().toISOString();
      const created = { id: randomUUID(), created_at: now, updated_at: now, ...row } as Row;
      rows(table).push(created);
      return structuredClone(created);
    },
    async update(table, id, patch) {
      const row = rows(table).find((r) => r.id === id);
      if (!row) return null;
      uniqueSlug(table, patch.slug, id);
      Object.assign(row, patch, { updated_at: new Date().toISOString() });
      return structuredClone(row);
    },
    async remove(table, id) {
      const list = rows(table);
      const index = list.findIndex((r) => r.id === id);
      if (index >= 0) list.splice(index, 1);
      return index >= 0;
    },
    async rateLimit(key, max, windowSeconds) {
      const now = Date.now();
      const entry = db.limits.get(key);
      if (!entry || entry.expires < now) {
        db.limits.set(key, { hits: 1, expires: now + windowSeconds * 1000 });
        return true;
      }
      return ++entry.hits <= max;
    },
    async upload(bucket, path, bytes, type) {
      db.files.set(`${bucket}/${path}`, { bytes, type });
    },
    async removeFile(bucket, path) {
      db.files.delete(`${bucket}/${path}`);
    },
    async fileUrl(bucket, path) {
      const file = db.files.get(`${bucket}/${path}`);
      if (!file) throw new ApiError(404, "not_found", "File not found");
      return `data:${file.type};base64,${Buffer.from(file.bytes).toString("base64")}`;
    },
  };
}
