import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type SiteService = { id: string; icon: string; title: string; body: string };
export type SitePhoto = { id: string; url: string; alt: string };
export type SiteIssue = { id: string; title: string; subtitle: string; pdf_url: string; cover_url: string };
export type SiteData = {
  content: Record<string, string>;
  services: SiteService[] | null;
  gallery: SitePhoto[] | null;
  herald: SiteIssue[] | null;
};

/** Public read of all editable content. Returns nulls when the database can't be reached so pages fall back to built-in content. */
export const getSiteData = createServerFn({ method: "GET" }).handler(async (): Promise<SiteData> => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const empty: SiteData = { content: {}, services: null, gallery: null, herald: null };
  if (!url || !key) return empty;
  const sb = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  try {
    const [c, s, g, h] = await Promise.all([
      // Page text has no public read policy; the server reads it with the privileged client and returns only key/value.
      import("@/integrations/supabase/client.server").then(({ supabaseAdmin }) => supabaseAdmin.from("site_content").select("key,value")),
      sb.from("services").select("id,icon,title,body").order("sort_order"),
      sb.from("gallery_photos").select("id,url,alt").order("sort_order"),
      sb.from("herald_issues").select("id,title,subtitle,pdf_url,cover_url").order("sort_order"),
    ]);
    if (c.error || s.error || g.error || h.error) {
      console.error("site data", c.error ?? s.error ?? g.error ?? h.error);
      return empty;
    }
    return {
      content: Object.fromEntries((c.data ?? []).map((r) => [r.key, r.value])),
      services: s.data ?? [],
      gallery: g.data ?? [],
      herald: h.data ?? [],
    };
  } catch (e) {
    console.error("site data", e);
    return empty;
  }
});
