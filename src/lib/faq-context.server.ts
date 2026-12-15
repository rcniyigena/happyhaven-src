import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { CONTENT_FIELDS } from "./content";

/** Builds a plain-text summary of the content staff saved in the admin dashboard, for the chat assistant. */
export async function loadFaqContext(): Promise<string> {
  try {
    const [c, s, h] = await Promise.all([
      supabaseAdmin.from("site_content").select("key,value"),
      supabaseAdmin.from("services").select("title,body").order("sort_order"),
      supabaseAdmin.from("herald_issues").select("title,subtitle").order("sort_order"),
    ]);
    const saved = Object.fromEntries((c.data ?? []).map((r) => [r.key, r.value]));
    const text = CONTENT_FIELDS.map((f) => `- ${f.group} / ${f.label}: ${saved[f.key] ?? f.value}`).join("\n");
    const services = (s.data ?? []).map((x) => `- ${x.title}: ${x.body}`).join("\n");
    const herald = (h.data ?? []).map((x) => `- ${x.title}${x.subtitle ? ` (${x.subtitle})` : ""}`).join("\n");
    return `\n\nLATEST WEBSITE CONTENT (edited by staff; this overrides any conflicting fact above):\nPage text:\n${text}${services ? `\n\nServices:\n${services}` : ""}${herald ? `\n\nOur Herald publications (newest first):\n${herald}` : ""}`;
  } catch (e) {
    console.error("faq context", e);
    return "";
  }
}
