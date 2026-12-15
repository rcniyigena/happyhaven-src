import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText } from "lucide-react";
import { Header, Footer } from "@/components/site/SiteChrome";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { useSite, siteQuery } from "@/lib/site";

export const Route = createFileRoute("/herald")({
  head: () => ({
    meta: [
      { title: "Our Herald — Happy Haven Newsletter Archive" },
      { name: "description", content: "Read every issue of the Happy Haven Herald: stories, news, and updates from our homes in Lewiston/Auburn, Maine." },
      { property: "og:title", content: "Our Herald — Happy Haven Newsletter Archive" },
      { property: "og:description", content: "Stories, news, and updates from Happy Haven homes in Lewiston/Auburn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  component: HeraldPage,
});

function HeraldPage() {
  const { c, herald } = useSite();
  const latest = herald[0];
  const rest = herald.slice(1);
  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <Header />
      <main id="main">
        <section className="mx-auto max-w-7xl px-6 pt-14 pb-10 md:pt-20">
          <p className="eyebrow">Our Herald</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight tracking-tight text-balance md:text-6xl">{c("heraldPage.title")}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{c("heraldPage.intro")}</p>
        </section>

        {latest && <section className="mx-auto max-w-7xl px-6 pb-16">
          <div className="grid items-center gap-8 rounded-3xl border border-border bg-card p-6 shadow-soft md:grid-cols-[280px_1fr] md:p-10">
            <a href={latest.pdf_url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl border border-border">
              {latest.cover_url ? <img src={latest.cover_url} alt={`Cover of the ${latest.title}`} className="aspect-[8.5/11] w-full object-cover object-top" /> : <span className="grid aspect-[8.5/11] w-full place-items-center bg-secondary text-primary"><FileText className="size-12" /></span>}
            </a>
            <div>
              <p className="eyebrow">Latest publication</p>
              <h2 className="mt-2 font-display text-3xl font-medium md:text-4xl">{latest.title}</h2>
              <p className="mt-2 text-muted-foreground">{latest.subtitle}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={latest.pdf_url} target="_blank" rel="noreferrer" className="btn btn-primary"><FileText className="size-4" />Read issue</a>
                <a href={latest.pdf_url} download className="btn btn-outline"><Download className="size-4" />Download PDF</a>
              </div>
            </div>
          </div>
        </section>}

        <section className="mx-auto max-w-7xl px-6 pb-20">
          <h2 className="font-display text-2xl font-medium md:text-3xl">Past issues</h2>
          <ul className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {rest.map((i) => (
              <li key={i.id}>
                <a href={i.pdf_url} target="_blank" rel="noreferrer" className="group block">
                  <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                    {i.cover_url ? <img src={i.cover_url} alt={`Cover of the ${i.title} Herald`} loading="lazy" className="aspect-[8.5/11] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]" /> : <span className="grid aspect-[8.5/11] w-full place-items-center bg-secondary text-primary"><FileText className="size-10" /></span>}
                  </div>
                  <p className="mt-3 font-semibold group-hover:text-primary">{i.title}</p>
                  <p className="text-sm text-muted-foreground">{i.subtitle} · PDF</p>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-20">
          <div className="grid items-center gap-8 rounded-3xl bg-deep p-8 text-deep-foreground md:grid-cols-[1fr_1.2fr] md:p-12">
            <div>
              <p className="eyebrow">Stay connected</p>
              <h2 className="mt-3 font-display text-3xl font-medium">Get the next Herald in your inbox</h2>
            </div>
            <NewsletterForm />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
