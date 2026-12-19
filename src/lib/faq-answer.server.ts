import { streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { loadFaqContext } from "./faq-context.server";
import { SYSTEM_PROMPT } from "./faq-prompt.server";
import type { ChatMessage } from "./faq-schema";

/** Only the fixed Happy Haven assistant can use this inference path. */
export async function answerFaqDirect(messages: ChatMessage[]): Promise<string> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: SYSTEM_PROMPT + await loadFaqContext(),
    input: messages,
    reasoning: { effort: "low", summary: "auto" },
    include: ["reasoning.encrypted_content"],
  });
  let text = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
    if (event.type === "response.incomplete") {
      throw new Error("The assistant could not finish its answer.");
    }
  }
  if (!text.trim()) throw new Error("The assistant returned no answer.");
  return text;
}

/** AWS uses the same site's published FAQ service, not a copied Gateway credential. */
export async function answerFaq(messages: ChatMessage[]): Promise<string> {
  const relayUrl = process.env["FAQ_PROXY_URL"];
  if (!relayUrl) return answerFaqDirect(messages);
  const secret = process.env["FAQ_PROXY_SECRET"];
  if (!secret) throw new Error("The assistant connection is not configured.");
  const target = new URL(relayUrl);
  if (target.protocol !== "https:" || target.pathname !== "/api/public/faq") {
    throw new Error("Invalid assistant connection.");
  }
  const response = await fetch(target, {
    method: "POST",
    headers: { "content-type": "application/json", "x-faq-proxy-secret": secret },
    body: JSON.stringify({ messages }),
  });
  if (!response.ok) throw new Error("The assistant connection is unavailable.");
  return z.object({ answer: z.string().min(1) }).parse(await response.json()).answer;
}