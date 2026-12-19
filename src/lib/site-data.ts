export type SiteService = { id: string; icon: string; title: string; body: string };
export type SitePhoto = { id: string; url: string; alt: string };
export type SiteIssue = { id: string; title: string; subtitle: string; pdf_url: string; cover_url: string };
export type SiteData = {
  content: Record<string, string>;
  services: SiteService[] | null;
  gallery: SitePhoto[] | null;
  herald: SiteIssue[] | null;
};
