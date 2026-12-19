import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { SiteData } from "./site-data";

/** Reads only public website content. The Vite fallbacks let a self-hosted Node build reach the same public data. */
export async function readSiteData(): Promise<SiteData> {
  const url = process.env["SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  const empty: SiteData = { content: {}, services: null, gallery: null, herald: null };
  if (!url || !key) return empty;

  const sb = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });

  try {
    const [content, services, gallery, herald] = await Promise.all([
      // The function exposes only public page text; site_content itself has no public SELECT policy.
      sb.rpc("get_public_site_content"),
      sb.from("services").select("id,icon,title,body").order("sort_order"),
      sb.from("gallery_photos").select("id,url,alt").order("sort_order"),
      sb.from("herald_issues").select("id,title,subtitle,pdf_url,cover_url").order("sort_order"),
    ]);
    if (content.error || services.error || gallery.error || herald.error) {
      console.error("site data", content.error ?? services.error ?? gallery.error ?? herald.error);
      return empty;
    }
    return {
      content: Object.fromEntries((content.data ?? []).map((row) => [row.key, row.value])),
      services: services.data ?? [],
      gallery: gallery.data ?? [],
      herald: herald.data ?? [],
    };
  } catch (error) {
    console.error("site data", error);
    return empty;
  }
}
