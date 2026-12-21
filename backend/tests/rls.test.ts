import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { seed } from "@/seed/content";

/** Runs the real migration in an in-process Postgres and checks it as each kind of user. */
const db = new PGlite();
const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
const EDITOR = "aaaaaaaa-0000-4000-8000-000000000002";
const STRANGER = "aaaaaaaa-0000-4000-8000-000000000003";

type Who = "anon" | "service_role" | { user: string };

async function as<T = Record<string, unknown>>(who: Who, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    const user = typeof who === "object" ? who.user : "";
    await tx.query("select set_config('test.uid', $1, true)", [user]);
    await tx.exec(`set local role ${typeof who === "object" ? "authenticated" : who}`);
    return (await tx.query<T>(sql, params)).rows;
  });
}
const count = async (who: Who, table: string) =>
  (await as<{ n: number }>(who, `select count(*)::int as n from ${table}`))[0].n;

beforeAll(async () => {
  // The parts of Supabase that the migration relies on.
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant usage on schema public, auth, storage to anon, authenticated, service_role;
    grant all on storage.objects to anon, authenticated, service_role;
  `);
  await db.exec(readFileSync("supabase/migrations/20261221000000_init.sql", "utf8"));

  for (const [table, rows] of Object.entries(seed)) {
    for (const row of rows) {
      const fields: Record<string, unknown> = { ...row };
      delete fields.service_slugs;
      delete fields.industry_slugs;
      const keys = Object.keys(fields);
      const values = keys.map((k) =>
        ["locations", "social_links", "statistics"].includes(k) ? JSON.stringify(fields[k]) : fields[k],
      );
      await db.query(`insert into public.${table} (${keys}) values (${keys.map((_, i) => `$${i + 1}`)})`, values);
    }
  }
  await db.exec(`
    insert into auth.users values ('${ADMIN}', 'a@x.test'), ('${EDITOR}', 'e@x.test'), ('${STRANGER}', 's@x.test');
    insert into public.profiles (id, role) values ('${ADMIN}', 'admin'), ('${EDITOR}', 'editor');
    insert into public.leads (id, name, email, message, consent_at)
      values ('bbbbbbbb-0000-4000-8000-000000000001', 'Lee', 'lee@x.test', 'Hello there', now());
    insert into public.lead_notes (lead_id, body) values ('bbbbbbbb-0000-4000-8000-000000000001', 'note');
    insert into public.job_applications (job_title, name, email, resume_path, resume_name, consent_at)
      values ('Dev', 'Sam', 'sam@x.test', 'a.pdf', 'a.pdf', now());
    insert into storage.objects (bucket_id, name) values ('resumes', 'a.pdf');
  `);
}, 60_000);

describe("anonymous visitors", () => {
  it.each(["leads", "lead_notes", "job_applications", "profiles", "rate_limits"])("cannot read %s", async (table) => {
    await expect(count("anon", `public.${table}`)).rejects.toThrow(/permission denied/);
  });
  it("see published content but no drafts", async () => {
    expect(await count("anon", "public.services")).toBe(seed.services.length);
    for (const table of ["case_studies", "testimonials", "jobs"]) expect(await count("anon", `public.${table}`)).toBe(0);
  });
  it("cannot see content scheduled for later", async () => {
    await db.exec("update public.faqs set published_at = now() + interval '1 day' where sort_order = 1");
    expect(await count("anon", "public.faqs")).toBe(seed.faqs.length - 1);
  });
  it("cannot write leads, content or settings directly", async () => {
    await expect(
      as("anon", "insert into public.leads (name, email, message, consent_at) values ('x','x@x','x', now())"),
    ).rejects.toThrow(/permission denied/);
    await expect(as("anon", "update public.site_settings set phone = '1'")).rejects.toThrow(/permission denied/);
    await expect(as("anon", "delete from public.services")).rejects.toThrow(/permission denied/);
  });
  it("cannot read resumes or call the rate limiter", async () => {
    expect(await count("anon", "storage.objects")).toBe(0);
    await expect(as("anon", "select public.check_rate_limit('k', 1, 1)")).rejects.toThrow(/permission denied/);
  });
});

describe("signed-in users without a profile", () => {
  it("get no more than visitors", async () => {
    const who = { user: STRANGER };
    expect(await count(who, "public.leads")).toBe(0);
    expect(await count(who, "public.case_studies")).toBe(0);
    await expect(
      as(who, "insert into public.faqs (question, answer) values ('q','a')"),
    ).rejects.toThrow(/row-level security/);
    await expect(
      as(who, "insert into public.profiles (id, role) values ($1, 'admin')", [STRANGER]),
    ).rejects.toThrow(/row-level security/);
  });
});

describe("editors", () => {
  const who = { user: EDITOR };
  it("manage content, including drafts", async () => {
    expect(await count(who, "public.case_studies")).toBe(1);
    const rows = await as(who, "update public.testimonials set quote = 'New' returning id");
    expect(rows).toHaveLength(1);
  });
  it("cannot read submissions or resumes", async () => {
    for (const table of ["leads", "lead_notes", "job_applications"]) expect(await count(who, `public.${table}`)).toBe(0);
    expect(await count(who, "storage.objects")).toBe(0);
  });
  it("cannot change settings or their own role", async () => {
    expect(await as(who, "update public.site_settings set phone = '1' returning id")).toHaveLength(0);
    expect(await as(who, "update public.profiles set role = 'admin' returning id")).toHaveLength(0);
  });
});

describe("admins", () => {
  const who = { user: ADMIN };
  it("read and manage submissions", async () => {
    expect(await count(who, "public.leads")).toBe(1);
    expect(await as(who, "update public.leads set status = 'won' returning id")).toHaveLength(1);
    expect(await count(who, "storage.objects")).toBe(1);
  });
  it("change other roles but not their own", async () => {
    const rows = await as<{ id: string }>(who, "update public.profiles set full_name = 'x' returning id");
    expect(rows.map((r) => r.id)).toEqual([EDITOR]);
  });
});

describe("functions", () => {
  it("link case studies, hidden from visitors until published", async () => {
    const [{ id }] = await as<{ id: string }>({ user: EDITOR }, "select id from public.case_studies");
    await as({ user: EDITOR }, "select public.set_case_study_links($1, array['devops'], array['education'])", [id]);
    expect(await count({ user: EDITOR }, "public.case_study_services")).toBe(1);
    expect(await count("anon", "public.case_study_services")).toBe(0);
    await db.query("update public.case_studies set status = 'published', published_at = now()");
    expect(await count("anon", "public.case_study_services")).toBe(1);
  });
  it("limit repeated calls", async () => {
    const call = async () =>
      (await as<{ ok: boolean }>("service_role", "select public.check_rate_limit('ip', 2, 60) as ok"))[0].ok;
    expect([await call(), await call(), await call()]).toEqual([true, true, false]);
  });
});
