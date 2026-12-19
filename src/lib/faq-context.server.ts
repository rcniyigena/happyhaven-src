import { CONTENT_FIELDS } from "./content";
import { readSiteData } from "./site-data.server";

/** Builds a plain-text summary of the content staff saved in the admin dashboard, for the chat assistant. */
export async function loadFaqContext(): Promise<string> {
  try {
    const data = await readSiteData();
    const text = CONTENT_FIELDS.map((field) => {
      const value = data.content[field.key] ?? field.value;
      return `- ${field.group} / ${field.label}: ${value}`;
    }).join("\n");
    const services = (data.services ?? []).map((service) => `- ${service.title}: ${service.body}`).join("\n");
    const herald = (data.herald ?? []).map((issue) => `- ${issue.title}${issue.subtitle ? ` (${issue.subtitle})` : ""}`).join("\n");
    return `\n\nLATEST WEBSITE CONTENT (edited by staff; this overrides any conflicting fact above):\nPage text:\n${text}${services ? `\n\nServices:\n${services}` : ""}${herald ? `\n\nOur Herald publications (newest first):\n${herald}` : ""}`;
  } catch (error) {
    console.error("faq context", error);
    return "";
  }
}
