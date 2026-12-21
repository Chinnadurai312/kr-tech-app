import { randomUUID } from "node:crypto";
import { applicationSchema, MAX_RESUME_BYTES } from "@/contracts";
import { sendAll } from "@/lib/email";
import { env } from "@/lib/env";
import { resumeType } from "@/lib/files";
import { isBot, limit, verifyTurnstile } from "@/lib/guard";
import { ApiError, handler, json, parse } from "@/lib/http";
import { store } from "@/lib/store";

const badResume = (message: string) =>
  new ApiError(422, "invalid", message, { resume: "Attach a PDF or DOCX file" });

export const POST = handler(async (req: Request) => {
  const tooLarge = new ApiError(413, "too_large", "The file is larger than 5 MB.", {
    resume: "Choose a file up to 5 MB",
  });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_RESUME_BYTES + 100_000) throw tooLarge;
  const form = await req.formData().catch(() => {
    throw new ApiError(400, "bad_form", "Send the application as form data.");
  });
  if (isBot(form.get("website"))) return json({ ok: true }, { status: 201 });

  const field = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : undefined;
  };
  const input = parse(applicationSchema, {
    job_slug: field("job_slug"),
    name: field("name"),
    email: field("email"),
    phone: field("phone"),
    cover_note: field("cover_note"),
    consent: field("consent") === "true",
  });
  const resume = form.get("resume");
  if (!(resume instanceof File) || resume.size === 0) throw badResume("Please attach your resume.");
  if (resume.size > MAX_RESUME_BYTES) throw tooLarge;
  const bytes = new Uint8Array(await resume.arrayBuffer());
  const kind = resumeType(resume.name, bytes);
  if (!kind) throw badResume("That file is not a valid PDF or DOCX.");
  await limit(req, "application", 5, 600);
  await verifyTurnstile(req, field("turnstile_token"));

  const job = await store({ as: "public" }).find("jobs", "slug", input.job_slug);
  if (!job) throw new ApiError(404, "job_closed", "This role is no longer open.");

  const db = store({ as: "service" });
  const path = `${job.id}/${randomUUID()}.${kind.ext}`;
  await db.upload("resumes", path, bytes, kind.type);
  try {
    await db.insert("job_applications", {
      job_id: job.id,
      job_title: job.title,
      name: input.name,
      email: input.email,
      phone: input.phone,
      cover_note: input.cover_note,
      resume_path: path,
      resume_name: resume.name.slice(-150),
      consent_at: new Date().toISOString(),
      status: "new",
    });
  } catch (err) {
    await db.removeFile("resumes", path).catch(() => console.error("[api] orphaned resume upload"));
    throw err;
  }

  const { CAREERS_TO_EMAIL: careers, SITE_URL } = env();
  await sendAll([
    careers
      ? { to: careers, subject: `New application: ${job.title}`, text: `${SITE_URL}/admin/applications` }
      : null,
    {
      to: input.email,
      subject: "We received your application",
      text: `Hello,\n\nThank you for applying for ${job.title} at KR Tech Solutions. We will review your application and reply by email.\n\nKR Tech Solutions`,
    },
  ]);
  return json({ ok: true }, { status: 201 });
});
