import { randomUUID } from "node:crypto";
import { requireStaff } from "@/lib/auth";
import { imageType } from "@/lib/files";
import { ApiError, handler, json } from "@/lib/http";
import { store } from "@/lib/store";

const MAX_BYTES = 3 * 1024 * 1024;

export const POST = handler(async (req: Request) => {
  const staff = await requireStaff(req);
  const tooLarge = new ApiError(413, "too_large", "Images can be up to 3 MB.");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) throw tooLarge;
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) throw new ApiError(422, "invalid", "Attach an image.");
  if (file.size > MAX_BYTES) throw tooLarge;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = imageType(bytes);
  if (!kind) throw new ApiError(422, "invalid", "Use a JPEG, PNG or WebP image.");
  const db = store(staff.scope);
  const path = `${randomUUID()}.${kind.ext}`;
  await db.upload("media", path, bytes, kind.type);
  return json({ url: await db.fileUrl("media", path) }, { status: 201 });
});
