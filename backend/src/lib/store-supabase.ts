import { createClient, type PostgrestError } from "@supabase/supabase-js";
import { env } from "./env";
import { ApiError } from "./http";
import type { Row, Scope, Store } from "./store";

const SIGNED_URL_SECONDS = 120;
const WITH_LINKS = "*, case_study_services(service_slug), case_study_industries(industry_slug)";

type Raw = Record<string, unknown>;

function fail(error: PostgrestError): never {
  if (error.code === "23505") {
    throw new ApiError(409, "conflict", "That slug is already in use.", { slug: "Already in use" });
  }
  if (error.code === "23503") {
    throw new ApiError(409, "in_use", "This item is linked to other content, or refers to something that does not exist.");
  }
  if (error.code === "42501") throw new ApiError(403, "forbidden", "You do not have permission to do that.");
  throw new Error(`database error ${error.code}`);
}

function flatten(row: Raw): Row {
  const { case_study_services: s, case_study_industries: i, ...rest } = row;
  if (s) rest.service_slugs = (s as { service_slug: string }[]).map((x) => x.service_slug);
  if (i) rest.industry_slugs = (i as { industry_slug: string }[]).map((x) => x.industry_slug);
  return rest as Row;
}

export function supabaseClient(scope: Scope) {
  const e = env();
  const key = scope.as === "service" ? e.SUPABASE_SECRET_KEY! : e.SUPABASE_PUBLISHABLE_KEY!;
  return createClient(e.SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    ...(scope.as === "staff" && { global: { headers: { Authorization: `Bearer ${scope.token}` } } }),
  });
}

export function supabaseStore(scope: Scope): Store {
  const db = supabaseClient(scope);
  const columns = (table: string) => (table === "case_studies" ? WITH_LINKS : "*");

  /** Case study links live in join tables, so split them off before writing. */
  const split = (table: string, row: Raw) => {
    if (table !== "case_studies") return { fields: row, links: null };
    const { service_slugs, industry_slugs, ...fields } = row;
    return { fields, links: service_slugs ? { p_services: service_slugs, p_industries: industry_slugs ?? [] } : null };
  };

  const find: Store["find"] = async (table, column, value) => {
    const { data, error } = await db.from(table).select(columns(table)).eq(column, value).maybeSingle();
    if (error) fail(error);
    return data ? flatten(data as unknown as Raw) : null;
  };

  return {
    find,

    async list(table, o) {
      let query = db.from(table).select(columns(table), { count: "exact" });
      for (const [column, value] of Object.entries(o.eq ?? {})) query = query.eq(column, value);
      for (const [join, column, value] of [
        ["case_study_services", "service_slug", o.service],
        ["case_study_industries", "industry_slug", o.industry],
      ] as const) {
        if (!value) continue;
        const { data, error } = await db.from(join).select("case_study_id").eq(column, value);
        if (error) fail(error);
        query = query.in("id", data.map((r) => r.case_study_id));
      }
      // Drop characters that have a meaning in PostgREST filters or LIKE patterns.
      const term = o.search?.term.replace(/[^\p{L}\p{N}\s@.+-]/gu, " ").trim();
      if (o.search && term) query = query.or(o.search.columns.map((c) => `${c}.ilike."%${term}%"`).join(","));
      const from = (o.page - 1) * o.pageSize;
      const { data, count, error } = await query
        .order(o.order[0], { ascending: !o.order[1] })
        .order("id")
        .range(from, from + o.pageSize - 1);
      if (error) {
        if (error.code === "PGRST103") return { items: [], total: count ?? 0 }; // past the last page
        fail(error);
      }
      return { items: (data as unknown as Raw[]).map(flatten), total: count ?? 0 };
    },

    async insert(table, row) {
      const { fields, links } = split(table, row);
      const { data, error } = await db.from(table).insert(fields).select("*").single();
      if (error) fail(error);
      if (links) {
        const linked = await db.rpc("set_case_study_links", { p_id: data.id, ...links });
        if (linked.error) {
          await db.from(table).delete().eq("id", data.id);
          fail(linked.error);
        }
      }
      return { ...data, ...(links && { service_slugs: links.p_services, industry_slugs: links.p_industries }) };
    },

    async update(table, id, patch) {
      const { fields, links } = split(table, patch);
      const { data, error } = await db.from(table).update(fields).eq("id", id).select("id").maybeSingle();
      if (error) fail(error);
      if (!data) return null;
      if (links) {
        const linked = await db.rpc("set_case_study_links", { p_id: id, ...links });
        if (linked.error) fail(linked.error);
      }
      return find(table, "id", id);
    },

    async remove(table, id) {
      const { data, error } = await db.from(table).delete().eq("id", id).select("id");
      if (error) fail(error);
      return data.length > 0;
    },

    async rateLimit(key, max, windowSeconds) {
      const { data, error } = await db.rpc("check_rate_limit", {
        p_key: key,
        p_max: max,
        p_window_seconds: windowSeconds,
      });
      if (error) fail(error);
      return data === true;
    },

    async upload(bucket, path, bytes, type) {
      const { error } = await db.storage.from(bucket).upload(path, bytes, { contentType: type });
      if (error) throw new Error("storage upload failed");
    },

    async removeFile(bucket, path) {
      const { error } = await db.storage.from(bucket).remove([path]);
      if (error) throw new Error("storage delete failed");
    },

    async fileUrl(bucket, path, downloadName) {
      const files = db.storage.from(bucket);
      if (bucket === "media") return files.getPublicUrl(path).data.publicUrl;
      const { data, error } = await files.createSignedUrl(path, SIGNED_URL_SECONDS, { download: downloadName ?? true });
      if (error) throw new Error("could not sign file URL");
      return data.signedUrl;
    },
  };
}
