import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Mail, Phone } from "lucide-react";
import { Header, Footer } from "@/components/site/SiteChrome";
import { serviceIcon } from "@/lib/programs";
import { useSite, slugify, siteQuery } from "@/lib/site";
import { telHref } from "@/lib/content";
import { galleryPhoto } from "@/lib/media";

export const Route = createFileRoute("/ourPrograms")({
  head: () => ({
    meta: [
      { title: "Our Programs — Happy Haven Support Services" },
      { name: "description", content: "Explore Happy Haven’s home and community support services for adults with IDD, autism and brain injury in Lewiston/Auburn, including eligibility and referrals." },
      { property: "og:title", content: "Our Programs — Happy Haven Support Services" },
      { property: "og:description", content: "Person-centered home and community support in Lewiston/Auburn since 2018. Learn about our services and how to make a referral." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  component: ProgramsPage,
});

function ProgramsPage() {
  const { c, services, info, herald } = useSite();
  const handbook = herald[0];
  const tel = telHref(c("contact.phone"));
  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-card focus:px-4 focus:py-2">Skip to content</a>
      <Header />
      <main id="main">
        <section className="mx-auto max-w-7xl px-6 pb-12 pt-12 md:pt-20">
          <p className="eyebrow">{c("hero.eyebrow")}</p>
          <h1 className="mt-4 font-display text-4xl font-medium leading-tight md:text-6xl">Our Programs</h1>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{c("programs.intro")}</p>
            <a href={tel} className="btn btn-primary"><Phone className="size-4" />Talk about a referral</a>
          </div>
          <img src={galleryPhoto(3)} alt="Happy Haven community members spending time together" className="mt-10 aspect-[4/3] w-full rounded-lg object-cover md:aspect-[3/1]" />
        </section>

        <section aria-labelledby="services-heading" className="mx-auto max-w-7xl px-6 pb-16 md:pb-24">
          <p className="eyebrow">Home & community based services</p>
          <h2 id="services-heading" className="mt-3 font-display text-3xl font-medium md:text-4xl">{c("programs.servicesHeading")}</h2>
          <div className="mt-10 grid gap-x-12 md:grid-cols-2">
            {services.map(({ id, icon, title, body: text }) => { const Icon = serviceIcon(icon); return (
              <article id={slugify(title)} key={id} className="border-t border-border py-8">
                <Icon className="size-7 text-primary" aria-hidden="true" />
                <h3 className="mt-4 font-display text-2xl font-medium">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
              </article>
            ); })}
          </div>
        </section>

        <section className="bg-secondary py-16 md:py-20" aria-labelledby="care-heading">
          <div className="mx-auto max-w-7xl px-6">
            <p className="eyebrow">A dedicated support team</p>
            <h2 id="care-heading" className="mt-3 font-display text-3xl font-medium md:text-4xl">{c("programs.careHeading")}</h2>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n}>
                  <h3 className="font-display text-2xl font-medium">{c(`programs.care.${n}.title`)}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{c(`programs.care.${n}.text`)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16 md:py-20" aria-labelledby="referrals-heading">
          <p className="eyebrow">Getting started</p>
          <h2 id="referrals-heading" className="mt-3 font-display text-3xl font-medium md:text-4xl">{c("programs.referralsHeading")}</h2>
          <dl className="mt-10 grid gap-10 md:grid-cols-3">
            {info.map(({ title, text }) => (
              <div key={title}><dt className="font-display text-xl font-medium">{title}</dt><dd className="mt-3 leading-relaxed text-muted-foreground">{text}</dd></div>
            ))}
          </dl>
          <p className="mt-8 text-muted-foreground">{c("programs.closing")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {handbook && <a href={handbook.pdf_url} target="_blank" rel="noreferrer" className="btn btn-outline"><FileText className="size-4" />{handbook.title}</a>}
            <Link to="/herald" className="btn btn-outline">Our Herald <ArrowRight className="size-4" /></Link>
          </div>
        </section>

        <section className="bg-deep py-14 text-deep-foreground">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-6">
            <div><h2 className="font-display text-3xl font-medium">{c("programs.ctaHeading")}</h2><p className="mt-3 opacity-85">{c("contact.address")}</p></div>
            <div className="flex flex-wrap gap-3">
              <a href={tel} className="btn btn-on-deep"><Phone className="size-4" />{c("contact.phone")}</a>
              <a href={`mailto:${c("contact.email")}`} className="btn btn-on-deep"><Mail className="size-4" />Email us</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}