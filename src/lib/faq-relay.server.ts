import { timingSafeEqual } from "node:crypto";
import { faqRequestSchema } from "./faq-schema";
import { answerFaqDirect } from "./faq-answer.server";

export async function handleFaqRelay(request: Request): Promise<Response> {
  const secret = process.env["FAQ_PROXY_SECRET"];
  const supplied = request.headers.get("x-faq-proxy-secret") ?? "";
  const expectedBytes = Buffer.from(secret ?? "");
  const suppliedBytes = Buffer.from(supplied);
  if (!secret || expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "JSON required" }, { status: 415 });
  }
  let data;
  try {
    const body = await request.text();
    if (body.length > 32_000) return Response.json({ error: "Request too large" }, { status: 413 });
    data = faqRequestSchema.safeParse(JSON.parse(body));
  } catch {
    return Response.json({ error: "Invalid question" }, { status: 400 });
  }
  if (!data.success) return Response.json({ error: "Invalid question" }, { status: 400 });
  try {
    const answer = await answerFaqDirect(data.data.messages);
    return Response.json({ answer }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("FAQ relay unavailable", error);
    return Response.json({ error: "Assistant unavailable. Please try again or call Happy Haven." }, { status: 502 });
  }
}