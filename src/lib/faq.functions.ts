import { createServerFn } from "@tanstack/react-start";
import { faqRequestSchema } from "./faq-schema";

export const askFaq = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => faqRequestSchema.parse(data))
  .handler(async ({ data }) => {
    const { answerFaq } = await import("./faq-answer.server");
    return answerFaq(data.messages);
  });
