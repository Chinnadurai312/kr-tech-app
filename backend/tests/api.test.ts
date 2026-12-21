import { beforeEach, describe, expect, it, vi } from "vitest";
import * as content from "@/app/api/v1/[resource]/route";
import * as contentItem from "@/app/api/v1/[resource]/[slug]/route";
import * as admin from "@/app/api/v1/admin/[resource]/route";
import * as adminItem from "@/app/api/v1/admin/[resource]/[id]/route";
import * as resume from "@/app/api/v1/admin/job-applications/[id]/resume/route";
import * as notes from "@/app/api/v1/admin/leads/[id]/notes/route";
import * as csv from "@/app/api/v1/admin/leads/export/route";
import * as media from "@/app/api/v1/admin/media/route";
import * as settings from "@/app/api/v1/admin/settings/route";
import * as session from "@/app/api/v1/demo/session/route";
import * as applications from "@/app/api/v1/job-applications/route";
import * as leads from "@/app/api/v1/leads/route";
import * as site from "@/app/api/v1/site/route";
import * as sitemap from "@/app/api/v1/sitemap/route";
import { resetDemo } from "@/lib/store-demo";

const URL_BASE = "http://api.test/api/v1";
const params = <T>(value: T) => ({ params: Promise.resolve(value) });

function request(method: string, path = "", body?: unknown, token?: string) {
  const isForm = body instanceof FormData;
  return new Request(URL_BASE + path, {
    method,
    headers: {
      "x-forwarded-for": "203.0.113.7",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body !== undefined && !isForm && { "Content-Type": "application/json" }),
    },
    body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
  });
}
async function signIn(role: "admin" | "editor") {
  const res = await session.POST(
    request("POST", "/demo/session", { email: `${role}@krtech.demo`, password: "test-password" }),
  );
  return (await res.json()).access_token as string;
}

const lead = { name: "Asha Rao", email: "asha@example.com", message: "We need a booking app.", consent: true };
const job = { slug: "developer", title: "Developer", location: "Remote", employment_type: "Full-time", summary: "Build things.", status: "published" };

function application(file: File, extra: Record<string, string> = {}) {
  const form = new FormData();
  const fields = { job_slug: "developer", name: "Sam", email: "sam@example.com", consent: "true", ...extra };
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  form.set("resume", file);
  return form;
}
const pdf = () => new File(["%PDF-1.7 test"], "cv.pdf", { type: "application/pdf" });

beforeEach(() => {
  resetDemo();
  vi.spyOn(console, "info").mockImplementation(() => {});
});

describe("public content", () => {
  it("lists services without long text and never lists drafts", async () => {
    const services = await (await content.GET(request("GET"), params({ resource: "services" }))).json();
    expect(services.total).toBe(15);
    expect(services.items[0]).not.toHaveProperty("body");
    const studies = await (await content.GET(request("GET"), params({ resource: "case-studies" }))).json();
    expect(studies.total).toBe(0);
  });
  it("paginates and filters posts", async () => {
    const res = await content.GET(request("GET", "/posts?category=engineering&page_size=1&page=2"), params({ resource: "posts" }));
    const body = await res.json();
    expect(body).toMatchObject({ total: 2, page: 2, page_size: 1 });
    expect(body.items).toHaveLength(1);
  });
  it("renders markdown on detail pages", async () => {
    const res = await contentItem.GET(request("GET"), params({ resource: "services", slug: "devops" }));
    expect((await res.json()).body_html).toContain("<h2>What we do</h2>");
  });
  it.each([
    ["case-studies", "placeholder-case-study"],
    ["services", "missing"],
    ["faqs", "x"],
    ["leads", "x"],
  ])("returns 404 for %s/%s", async (resource, slug) => {
    expect((await contentItem.GET(request("GET"), params({ resource, slug }))).status).toBe(404);
  });
  it.each(["leads", "job-applications", "profiles", "constructor"])("does not expose %s", async (resource) => {
    expect((await content.GET(request("GET"), params({ resource }))).status).toBe(404);
  });
  it("returns site data and a sitemap", async () => {
    expect((await (await site.GET()).json()).services).toHaveLength(15);
    const xml = await (await sitemap.GET()).text();
    expect(xml).toContain("/services/devops</loc>");
    expect(xml).not.toContain("placeholder");
  });
});

describe("leads", () => {
  it("saves a valid lead for admins to see", async () => {
    expect((await leads.POST(request("POST", "/leads", lead))).status).toBe(201);
    const token = await signIn("admin");
    const list = await (await admin.GET(request("GET", "/admin/leads?search=asha", undefined, token), params({ resource: "leads" }))).json();
    expect(list.items[0]).toMatchObject({ name: "Asha Rao", status: "new" });
    expect(list.items[0].consent_at).toBeTruthy();
  });
  it("explains invalid fields", async () => {
    const res = await leads.POST(request("POST", "/leads", { ...lead, email: "nope", consent: false }));
    expect(res.status).toBe(422);
    expect(Object.keys((await res.json()).error.fields).sort()).toEqual(["consent", "email"]);
  });
  it("silently drops honeypot submissions", async () => {
    expect((await leads.POST(request("POST", "/leads", { ...lead, website: "spam" }))).status).toBe(201);
    const token = await signIn("admin");
    const list = await (await admin.GET(request("GET", "/admin/leads", undefined, token), params({ resource: "leads" }))).json();
    expect(list.total).toBe(0);
  });
  it("limits repeated submissions", async () => {
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) codes.push((await leads.POST(request("POST", "/leads", lead))).status);
    expect(codes).toEqual([201, 201, 201, 201, 201, 429]);
  });
  it("rejects bodies that are not JSON objects", async () => {
    expect((await leads.POST(request("POST", "/leads", [1]))).status).toBe(400);
  });
});

describe("job applications", () => {
  const publish = async () => {
    const token = await signIn("admin");
    expect((await admin.POST(request("POST", "", job, token), params({ resource: "jobs" }))).status).toBe(201);
    return token;
  };
  it("stores the resume and lets an admin download it, then removes both", async () => {
    const token = await publish();
    expect((await applications.POST(request("POST", "", application(pdf())))).status).toBe(201);
    const { items } = await (await admin.GET(request("GET", "", undefined, token), params({ resource: "job-applications" }))).json();
    const ctx = params({ id: items[0].id });
    const file = await (await resume.GET(request("GET", "", undefined, token), ctx)).json();
    expect(file).toMatchObject({ name: "cv.pdf", url: expect.stringContaining("application/pdf") });
    expect((await resume.GET(request("GET", "", undefined, await signIn("editor")), ctx)).status).toBe(403);
    const removed = await adminItem.DELETE(request("DELETE", "", undefined, token), params({ resource: "job-applications", id: items[0].id }));
    expect(removed.status).toBe(204);
  });
  it.each([
    ["a renamed program", new File(["MZ not a pdf"], "cv.pdf")],
    ["a zip that is not a document", new File(["PK\x03\x04 other"], "cv.docx")],
    ["a wrong extension", new File(["%PDF-1.7"], "cv.exe")],
  ])("rejects %s", async (_name, file) => {
    await publish();
    expect((await applications.POST(request("POST", "", application(file)))).status).toBe(422);
  });
  it("rejects files over 5 MB and closed roles", async () => {
    await publish();
    const big = new File(["%PDF-", new Uint8Array(5 * 1024 * 1024)], "cv.pdf");
    expect((await applications.POST(request("POST", "", application(big)))).status).toBe(413);
    const closed = application(pdf(), { job_slug: "placeholder-role" });
    expect((await applications.POST(request("POST", "", closed))).status).toBe(404);
  });
});

describe("admin access", () => {
  it("requires a valid token", async () => {
    const ctx = params({ resource: "services" });
    expect((await admin.GET(request("GET"), ctx)).status).toBe(401);
    expect((await admin.GET(request("GET", "", undefined, "a.b"), ctx)).status).toBe(401);
    const token = await signIn("editor");
    const forged = Buffer.from(JSON.stringify({ email: "x", role: "admin", exp: 9e15 })).toString("base64url");
    expect((await admin.GET(request("GET", "", undefined, `${forged}.${token.split(".")[1]}`), ctx)).status).toBe(401);
  });
  it("rejects a wrong password", async () => {
    const res = await session.POST(request("POST", "", { email: "admin@krtech.demo", password: "x" }));
    expect(res.status).toBe(401);
  });
  it("keeps editors out of admin-only areas", async () => {
    const token = await signIn("editor");
    const get = () => request("GET", "", undefined, token);
    const id = "00000000-0000-4000-8000-000000000001";
    const responses = await Promise.all([
      admin.GET(get(), params({ resource: "leads" })),
      admin.GET(get(), params({ resource: "job-applications" })),
      adminItem.GET(get(), params({ resource: "leads", id })),
      adminItem.DELETE(request("DELETE", "", undefined, token), params({ resource: "leads", id })),
      csv.GET(get()),
      notes.GET(get(), params({ id })),
      settings.GET(get()),
      settings.PUT(request("PUT", "", {}, token)),
    ]);
    expect(responses.map((r) => r.status)).toEqual(Array(8).fill(403));
  });
});

describe("admin content", () => {
  it("lets an editor create, publish, update, unpublish and delete", async () => {
    const token = await signIn("editor");
    const draft = { slug: "hello", title: "Hello", category_slug: "startups", excerpt: "Hi", author_name: "KR", status: "draft" };
    const post = await (await admin.POST(request("POST", "", draft, token), params({ resource: "posts" }))).json();
    const ctx = params({ resource: "posts", id: post.id });
    const publicStatus = async () => (await contentItem.GET(request("GET"), params({ resource: "posts", slug: "hello" }))).status;
    expect(await publicStatus()).toBe(404);
    const live = await (await adminItem.PATCH(request("PATCH", "", { status: "published" }, token), ctx)).json();
    expect(live.published_at).toBeTruthy();
    expect(await publicStatus()).toBe(200);
    const edited = await (await adminItem.PUT(request("PUT", "", { ...draft, title: "Changed", status: "published" }, token), ctx)).json();
    expect(edited).toMatchObject({ title: "Changed", published_at: live.published_at });
    await adminItem.PATCH(request("PATCH", "", { status: "draft" }, token), ctx);
    expect(await publicStatus()).toBe(404);
    expect((await adminItem.DELETE(request("DELETE", "", undefined, token), ctx)).status).toBe(204);
  });
  it("reports a duplicate slug", async () => {
    const token = await signIn("editor");
    const res = await admin.POST(request("POST", "", { slug: "startups", title: "Again" }, token), params({ resource: "post-categories" }));
    expect(res.status).toBe(409);
  });
  it("checks image content", async () => {
    const token = await signIn("editor");
    const upload = (bytes: BlobPart) => {
      const form = new FormData();
      form.set("file", new File([bytes], "a.png", { type: "image/png" }));
      return media.POST(request("POST", "", form, token));
    };
    expect((await upload(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).status).toBe(201);
    expect((await upload("<svg onload=alert(1)>")).status).toBe(422);
  });
  it("cannot create or rewrite leads", async () => {
    const token = await signIn("admin");
    expect((await admin.POST(request("POST", "", lead, token), params({ resource: "leads" }))).status).toBe(405);
  });
  it("adds notes, changes status and exports leads", async () => {
    await leads.POST(request("POST", "", { ...lead, company: "=HYPERLINK(1)" }));
    const token = await signIn("admin");
    const { items } = await (await admin.GET(request("GET", "", undefined, token), params({ resource: "leads" }))).json();
    const id = items[0].id;
    expect((await notes.POST(request("POST", "", { body: "Called" }, token), params({ id }))).status).toBe(201);
    expect((await (await notes.GET(request("GET", "", undefined, token), params({ id }))).json()).items[0].body).toBe("Called");
    const status = (value: string) => adminItem.PATCH(request("PATCH", "", { status: value }, token), params({ resource: "leads", id }));
    expect((await status("qualified")).status).toBe(200);
    expect((await status("bogus")).status).toBe(422);
    expect(await (await csv.GET(request("GET", "", undefined, token))).text()).toContain(`"'=HYPERLINK(1)"`);
  });
  it("saves settings", async () => {
    const token = await signIn("admin");
    const res = await settings.PUT(request("PUT", "", { company_name: "KR", statistics: [{ value: "3", label: "Offices" }] }, token));
    expect(res.status).toBe(200);
    expect((await (await site.GET()).json()).settings.statistics).toHaveLength(1);
  });
});
