import { leadSchema } from "@/contracts";
import { sendAll } from "@/lib/email";
import { env } from "@/lib/env";
import { isBot, limit, verifyTurnstile } from "@/lib/guard";
import { handler, json, parse, readJson } from "@/lib/http";
import { store } from "@/lib/store";

export const POST = handler(async (req: Request) => {
  const body = await readJson(req, 20_000);
  if (isBot(body.website)) return json({ ok: true }, { status: 201 });
  const { name, email, phone, country, company, service, budget, message, source_page, utm } = parse(leadSchema, body);
  await limit(req, "lead", 5, 600);
  await verifyTurnstile(req, body.turnstile_token);

  await store({ as: "service" }).insert("leads", {
    name, email, phone, country, company, service, budget, message, source_page, utm,
    consent_at: new Date().toISOString(),
    status: "new",
  });

  const { LEADS_TO_EMAIL: sales, SITE_URL } = env();
  await sendAll([
    sales
      ? {
          to: sales,
          replyTo: email,
          subject: "New consultation request",
          text: [
            `Name: ${name}`,
            `Email: ${email}`,
            `Phone: ${phone ?? "-"}`,
            `Company: ${company ?? "-"}`,
            `Service: ${service ?? "-"}`,
            `Budget: ${budget ?? "-"}`,
            "",
            message,
            "",
            `${SITE_URL}/admin/leads`,
          ].join("\n"),
        }
      : null,
    {
      to: email,
      subject: "We received your message",
      text: "Hello,\n\nThank you for contacting KR Tech Solutions. We have your message and will reply by email.\n\nIf you did not send this request, you can ignore this message.\n\nKR Tech Solutions",
    },
  ]);
  return json({ ok: true }, { status: 201 });
});
