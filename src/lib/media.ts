import { assetUrl } from "@/lib/assets";

type Pointer = { url: string };

const galleryMods = import.meta.glob<Pointer>("@/assets/gallery/*.asset.json", { eager: true, import: "default" });
const heraldMods = import.meta.glob<Pointer>("@/assets/herald/*.asset.json", { eager: true, import: "default" });

const num = (p: string) => Number(p.match(/gallery-(\d+)\.jpg/)?.[1] ?? 0);

export const GALLERY = Object.entries(galleryMods)
  .sort(([a], [b]) => num(a) - num(b))
  .map(([path, mod]) => ({ id: num(path), url: assetUrl(mod.url) }));

export const galleryPhoto = (id: number): string => GALLERY.find((g) => g.id === id)?.url ?? GALLERY[0]?.url ?? "";

const h = (key: string) => assetUrl(heraldMods[`/src/assets/herald/${key}.asset.json`]?.url ?? "");

const issue = (slug: string, title: string, subtitle: string) => ({
  slug, title, subtitle, pdf: h(`${slug}.pdf`), cover: h(`${slug}-cover.jpg`),
});

/** Newest first. */
export const HERALD_ISSUES = [
  issue("consumer-handbook-2025", "Consumer Handbook · 2025", "Updated edition"),
  issue("herald-2021-04", "April – May 2021", "Spring issue"),
  issue("herald-2020-12", "December 2020", "Issue 6"),
  issue("herald-2020-11", "November 2020", "Issue 5"),
  issue("herald-2020-10", "October 2020", "Issue 4"),
  issue("herald-2021-09", "September 2020", "Issue 3"),
  issue("herald-2020-08", "August 2020", "Issue 2"),
];
