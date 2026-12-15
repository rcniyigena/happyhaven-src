import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getSiteData } from "@/lib/site.functions";
import { CONTENT_DEFAULTS } from "@/lib/content";
import { SERVICES } from "@/lib/programs";
import { GALLERY, HERALD_ISSUES } from "@/lib/media";
import { assetUrl } from "@/lib/assets";

export const siteQuery = queryOptions({
  queryKey: ["site-data"],
  queryFn: () => getSiteData(),
  staleTime: 30_000,
});

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Page content with built-in fallbacks for anything not set or when the database is unreachable. */
export function useSite() {
  const { data } = useSuspenseQuery(siteQuery);
  const c = (key: string) => {
    const v = data.content[key];
    return v && v.trim() ? v : (CONTENT_DEFAULTS[key] ?? "");
  };
  const services = data.services ?? SERVICES.map((s) => ({ id: s.title, icon: s.iconName, title: s.title, body: s.text }));
  const gallery = (data.gallery ?? GALLERY.map((g) => ({ id: String(g.id), url: g.url, alt: "Happy Haven community moment" })))
    .map((g) => ({ ...g, url: assetUrl(g.url) }));
  const herald = (data.herald ?? HERALD_ISSUES.map((i) => ({ id: i.slug, title: i.title, subtitle: i.subtitle, pdf_url: i.pdf, cover_url: i.cover })))
    .map((i) => ({ ...i, pdf_url: assetUrl(i.pdf_url), cover_url: assetUrl(i.cover_url) }));
  const info = [1, 2, 3].map((n) => ({ title: c(`info.${n}.title`), text: c(`info.${n}.text`) }));
  return { c, services, gallery, herald, info };
}
