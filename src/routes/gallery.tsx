import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Header, Footer } from "@/components/site/SiteChrome";
import { useSite, siteQuery } from "@/lib/site";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Life at Happy Haven" },
      { name: "description", content: "Photos of the people, homes, and community moments that make Happy Haven in Lewiston/Auburn, Maine." },
      { property: "og:title", content: "Gallery — Life at Happy Haven" },
      { property: "og:description", content: "The people, homes, and community moments of Happy Haven." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  component: GalleryPage,
});

function GalleryPage() {
  const { c, gallery: GALLERY } = useSite();
  const [open, setOpen] = useState<number | null>(null);
  const n = GALLERY.length;
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, step]);

  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <Header />
      <main id="main">
        <section className="mx-auto max-w-7xl px-6 pt-14 pb-10 md:pt-20">
          <p className="eyebrow">Our gallery</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight tracking-tight text-balance md:text-6xl">{c("galleryPage.title")}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{c("galleryPage.intro")}</p>
        </section>
        <section className="mx-auto max-w-7xl px-6 pb-24">
          <ul className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>li]:mb-4">
            {GALLERY.map((g, i) => (
              <li key={g.id} className="break-inside-avoid">
                <button onClick={() => setOpen(i)} className="group block w-full overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" aria-label={`Open photo ${i + 1} of ${n}`}>
                  <img src={g.url} alt={g.alt} loading="lazy" className="w-full transition-transform duration-300 group-hover:scale-[1.03]" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />

      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-50 flex items-center justify-center bg-deep/95 p-4" onClick={() => setOpen(null)}>
          <img src={GALLERY[open]?.url} alt={`Happy Haven community moment ${open + 1}`} className="max-h-[85vh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
          <button aria-label="Close" onClick={() => setOpen(null)} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-background/15 text-deep-foreground hover:bg-background/25"><X className="size-5" /></button>
          <button aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-3 grid size-11 place-items-center rounded-full bg-background/15 text-deep-foreground hover:bg-background/25"><ChevronLeft className="size-6" /></button>
          <button aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-3 grid size-11 place-items-center rounded-full bg-background/15 text-deep-foreground hover:bg-background/25"><ChevronRight className="size-6" /></button>
          <p className="absolute bottom-4 text-sm text-deep-foreground/80">{open + 1} / {n}</p>
        </div>
      )}
    </div>
  );
}
