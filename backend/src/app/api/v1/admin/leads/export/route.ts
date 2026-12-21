import { requireStaff } from "@/lib/auth";
import { handler } from "@/lib/http";
import { store, type Row } from "@/lib/store";
import { csvCell } from "@/lib/text";

const COLUMNS = [
  "created_at", "status", "name", "email", "phone", "country", "company",
  "service", "budget", "message", "source_page", "utm", "consent_at",
];
const BATCH = 500;

export const GET = handler(async (req: Request) => {
  const staff = await requireStaff(req, "admin");
  const db = store(staff.scope);
  const rows: Row[] = [];
  for (let page = 1; ; page++) {
    const { items } = await db.list("leads", { order: ["created_at", true], page, pageSize: BATCH });
    rows.push(...items);
    if (items.length < BATCH) break;
  }
  const lines = [COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => csvCell(r[c])).join(","))];
  // The byte order mark makes Excel read the file as UTF-8.
  return new Response("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="leads.csv"',
      "Cache-Control": "no-store",
    },
  });
});
