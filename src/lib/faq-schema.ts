import { z } from "zod";

// The relay accepts website questions only, never models, prompts, tools or gateway options.
export const faqRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(2000),
  }).strict()).min(1).max(12),
}).strict();

export type ChatMessage = z.infer<typeof faqRequestSchema>["messages"][number];