import { requireStaff } from "@/lib/auth";
import { handler, json } from "@/lib/http";

export const GET = handler(async (req: Request) => {
  const { email, role } = await requireStaff(req);
  return json({ email, role });
});
