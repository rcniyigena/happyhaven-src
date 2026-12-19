import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/faq")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleFaqRelay } = await import("@/lib/faq-relay.server");
        return handleFaqRelay(request);
      },
    },
  },
});