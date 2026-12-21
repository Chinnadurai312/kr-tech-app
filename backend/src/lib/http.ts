import { z } from "zod";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const notFound = () => new ApiError(404, "not_found", "Not found");
export const PUBLIC_CACHE = "public, max-age=0, s-maxage=30, stale-while-revalidate=120";

export function json(data: unknown, init: { status?: number; cache?: string } = {}) {
  return Response.json(data, {
    status: init.status ?? 200,
    headers: { "Cache-Control": init.cache ?? "no-store" },
  });
}

/** Turns thrown errors into one response format and never exposes internal details. */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof ApiError) {
        const { code, message, fields } = err;
        return json({ error: { code, message, ...(fields && { fields }) } }, { status: err.status });
      }
      console.error("[api] unexpected error:", err instanceof Error ? err.message : "unknown");
      return json(
        { error: { code: "internal", message: "Something went wrong. Please try again." } },
        { status: 500 },
      );
    }
  };
}

export function parse<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[issue.path.join(".") || "form"] ??= issue.message;
  throw new ApiError(422, "invalid", "Please check the highlighted fields.", fields);
}

export async function readJson(req: Request, maxChars = 500_000): Promise<Record<string, unknown>> {
  const tooLarge = new ApiError(413, "too_large", "Request is too large");
  if (Number(req.headers.get("content-length") ?? 0) > maxChars * 4) throw tooLarge;
  const raw = await req.text();
  if (raw.length > maxChars) throw tooLarge;
  try {
    const value = JSON.parse(raw);
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch {
    /* fall through */
  }
  throw new ApiError(400, "bad_json", "Request body must be a JSON object");
}

export function paging(params: URLSearchParams, max = 100) {
  const int = (key: string, fallback: number) => {
    const n = Number(params.get(key) ?? fallback);
    return Number.isInteger(n) && n > 0 ? n : fallback;
  };
  return { page: Math.min(int("page", 1), 10_000), pageSize: Math.min(int("page_size", 12), max) };
}
