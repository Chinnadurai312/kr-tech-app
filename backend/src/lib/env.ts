import { z } from "zod";

const blank = z
  .string()
  .trim()
  .optional()
  .transform((v) => v || undefined);

const schema = z
  .object({
    NODE_ENV: z.string().default("development"),
    DEMO_MODE: z
      .string()
      .optional()
      .transform((v) => v === "true"),
    DEMO_ADMIN_PASSWORD: blank,
    SUPABASE_URL: blank,
    SUPABASE_PUBLISHABLE_KEY: blank,
    SUPABASE_SECRET_KEY: blank,
    SITE_URL: z
      .string()
      .trim()
      .default("http://localhost:4200")
      .transform((v) => v.replace(/\/$/, "")),
    TURNSTILE_SITE_KEY: blank,
    TURNSTILE_SECRET_KEY: blank,
    RESEND_API_KEY: blank,
    EMAIL_FROM: blank,
    LEADS_TO_EMAIL: blank,
    CAREERS_TO_EMAIL: blank,
  })
  .superRefine((env, ctx) => {
    const need = (key: keyof typeof env, why: string) => {
      if (!env[key]) ctx.addIssue({ code: "custom", path: [key], message: why });
    };
    if (env.DEMO_MODE) {
      need("DEMO_ADMIN_PASSWORD", "required when DEMO_MODE=true");
      return;
    }
    need("SUPABASE_URL", "required unless DEMO_MODE=true");
    need("SUPABASE_PUBLISHABLE_KEY", "required unless DEMO_MODE=true");
    need("SUPABASE_SECRET_KEY", "required unless DEMO_MODE=true");
    if (env.NODE_ENV === "production") {
      need("TURNSTILE_SITE_KEY", "required in production");
      need("TURNSTILE_SECRET_KEY", "required in production");
    }
  });

export type Env = z.output<typeof schema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = schema.safeParse(source);
  if (result.success) return result.data;
  const lines = result.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`);
  throw new Error(`Invalid environment. See backend/.env.example.\n${lines.join("\n")}`);
}

let cached: Env | undefined;
export const env = (): Env => (cached ??= parseEnv(process.env));
