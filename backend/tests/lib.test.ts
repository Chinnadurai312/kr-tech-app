import { describe, expect, it, vi } from "vitest";
import { sendAll } from "@/lib/email";
import { parseEnv } from "@/lib/env";
import { csvCell, markdown } from "@/lib/text";

describe("markdown", () => {
  it("removes scripts, handlers and unsafe links", () => {
    const html = markdown('# Hi\n<script>alert(1)</script><img src=x onerror=alert(1)>\n\n[x](javascript:alert(1))');
    expect(html).toContain("<h2>Hi</h2>");
    expect(html).not.toMatch(/script|onerror|javascript/);
  });
});

describe("csvCell", () => {
  it.each(["=1+1", "+1", "-1", "@x", "\t=1", " =1"])("neutralises %j", (v) => expect(csvCell(v)).toBe(`"'${v}"`));
  it("escapes quotes", () => expect(csvCell('a "b"')).toBe('"a ""b"""'));
});

describe("email", () => {
  it("logs a failure without throwing or leaking the address", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const send = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue(undefined);
    await sendAll([{ to: "a@x.test", subject: "", text: "" }, null, { to: "b@x.test", subject: "", text: "" }], { send });
    expect(send).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(log.mock.calls)).not.toContain("a@x.test");
  });
});

describe("environment", () => {
  const supabase = { SUPABASE_URL: "http://x", SUPABASE_PUBLISHABLE_KEY: "p", SUPABASE_SECRET_KEY: "s" };
  it("needs Supabase unless demo mode is chosen", () => {
    expect(() => parseEnv({})).toThrow(/SUPABASE_URL/);
    expect(parseEnv(supabase).DEMO_MODE).toBe(false);
    expect(() => parseEnv({ DEMO_MODE: "true" })).toThrow(/DEMO_ADMIN_PASSWORD/);
  });
  it("needs Turnstile in production", () => {
    expect(() => parseEnv({ ...supabase, NODE_ENV: "production" })).toThrow(/TURNSTILE_SECRET_KEY/);
  });
});
