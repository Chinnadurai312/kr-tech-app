import { settingsSchema } from "@/contracts";
import { requireStaff } from "@/lib/auth";
import { handler, json, notFound, parse, readJson } from "@/lib/http";
import { store } from "@/lib/store";

export const GET = handler(async (req: Request) => {
  const staff = await requireStaff(req, "admin");
  return json(await store(staff.scope).find("site_settings", "id", 1));
});

export const PUT = handler(async (req: Request) => {
  const staff = await requireStaff(req, "admin");
  const row = await store(staff.scope).update("site_settings", 1, parse(settingsSchema, await readJson(req)));
  if (!row) throw notFound();
  return json(row);
});
