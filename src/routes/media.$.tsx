import { createFileRoute } from "@tanstack/react-router";

function notFound() {
  return new Response("Not found", { status: 404 });
}

/** Serves staff uploads on Lovable, or relays them through the published site on self-hosted copies. */
export const Route = createFileRoute("/media/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const path = params._splat ?? "";
        if (!path || path.includes("..") || path.includes("\\")) return notFound();

        if (process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin.storage.from("site-media").download(path);
          if (error || !data) return notFound();
          return new Response(data, {
            headers: {
              "content-type": data.type || "application/octet-stream",
              "cache-control": "public, max-age=31536000, immutable",
            },
          });
        }

        const origin = process.env["SITE_MEDIA_ORIGIN"] ?? import.meta.env["VITE_ASSET_ORIGIN"];
        if (!origin) return notFound();
        const encodedPath = path.split("/").filter(Boolean).map(encodeURIComponent).join("/");
        const target = new URL(`/media/${encodedPath}`, origin.endsWith("/") ? origin : `${origin}/`);
        if (new URL(request.url).origin === target.origin) return notFound();
        const upstream = await fetch(target);
        if (!upstream.ok || !upstream.body) return notFound();
        return new Response(upstream.body, {
          headers: {
            "content-type": upstream.headers.get("content-type") ?? "application/octet-stream",
            "cache-control": upstream.headers.get("cache-control") ?? "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
