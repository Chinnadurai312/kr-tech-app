import { env } from "@/lib/env";

/** Fail at startup, not on the first request, when configuration is wrong. */
export function register() {
  if (env().DEMO_MODE) {
    console.warn("[demo] DEMO_MODE is on: data lives in memory and is lost on restart. Do not deploy like this.");
  }
}
