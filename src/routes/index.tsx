import { serviceIcon } from "@/lib/programs";
import { useSite, slugify, siteQuery } from "@/lib/site";
import { VALUE_COUNT, telHref } from "@/lib/content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Clock, Facebook, HeartHandshake, Linkedin, Mail, MailCheck, MapPin, Menu, Phone, PlayCircle, ShieldCheck, Users, Home, Sparkles, Car, X, Wrench, Briefcase, LogIn,
} from "lucide-react";
import { MaintenanceDialog } from "@/components/site/MaintenanceDialog";
import { IntroVideo } from "@/components/site/IntroVideo";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { FaqChat } from "@/components/site/FaqChat";
import { galleryPhoto } from "@/lib/media";

import { Header, Footer, SOCIALS, IMG, ORIGIN, CAREERS } from "@/components/site/SiteChrome";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Happy Haven — Supportive Homes in Lewiston/Auburn" },
      { name: "description", content: "Happy Haven builds supportive homes where adults with intellectual and developmental disabilities and autism are inspired to dream and encouraged to live those dreams." },
      { property: "og:title", content: "Happy Haven — Supportive Homes in Lewiston/Auburn" },
      { property: "og:description", content: "Supporting independence and community growth for adults with intellectual and developmental disabilities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: `${IMG}/our_team.jpg` },
      { name: "twitter:image", content: `${IMG}/our_team.jpg` },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  component: Index,
});





function SectionHead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-medium leading-tight tracking-tight text-balance md:text-5xl">{title}</h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{intro}</p>}
    </div>
  );
}

function Index() {
  const { c, services, info, herald } = useSite();
  const values = Array.from({ length: VALUE_COUNT }, (_, i) => [c(`values.${i + 1}.title`), c(`values.${i + 1}.text`)] as const);
  const handbook = herald[0];
  return (
    <div id="top" className="min-h-screen bg-background font-sans text-foreground antialiased">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2">Skip to content</a>
      <Header />
      <IntroVideo />
      <FaqChat />
      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-8 md:pt-16 lg:gap-12">
          <div>
            <p className="eyebrow">{c("hero.eyebrow")}</p>
            <h1 className="mt-4 font-display text-5xl font-medium leading-[1.02] tracking-tight text-balance lg:text-7xl">
              {c("hero.title")} <em className="font-normal text-primary">{c("hero.titleAccent")}</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {c("hero.intro")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#ourService" className="btn btn-primary">Explore our services <ArrowRight className="size-4" /></a>
              <a href={c("hero.videoUrl")} className="btn btn-outline"><PlayCircle className="size-4" /> Watch our story</a>
            </div>
          </div>
          <div className="relative">
            <img src={`${IMG}/our_team.jpg`} alt="The Happy Haven team" className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-lift sm:aspect-[5/4] lg:aspect-[4/5]" />
            <div className="absolute -bottom-6 left-6 right-6 rounded-2xl border border-border bg-card p-5 shadow-soft sm:left-auto sm:max-w-xs">
              <p className="font-display text-lg leading-snug">{c("hero.quote")}</p>
            </div>
          </div>
        </section>

        {/* Mission */}
        <section id="Mission" className="bg-secondary py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-6">
            <SectionHead eyebrow="Who we are" title={c("mission.heading")} />
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <article className="rounded-3xl bg-card p-8 shadow-soft md:p-10">
                <p className="eyebrow">Mission · Why we exist</p>
                <p className="mt-4 text-lg leading-relaxed">{c("mission.text")}</p>
              </article>
              <article className="rounded-3xl bg-deep p-8 text-deep-foreground md:p-10">
                <p className="eyebrow">Vision · Where we are headed</p>
                <p className="mt-4 text-lg leading-relaxed">{c("vision.text")}</p>
              </article>
            </div>
            <div className="mt-16">
              <p className="eyebrow">Values · How we serve + deliver care</p>
              <ul className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
                {values.map(([t, d]) => (
                  <li key={t} className="bg-card p-6 transition-colors hover:bg-background">
                    <h3 className="font-display text-xl font-medium">{t}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Founders */}
        <section id="founders" className="mx-auto grid max-w-7xl items-start gap-12 px-6 py-20 md:py-28 lg:grid-cols-[0.9fr_1.1fr]">
          <img src={`${IMG}/amanda_gael.png`} alt="Founders Gael and Amanda Karomba" loading="lazy" className="w-full rounded-[2rem] bg-secondary object-cover lg:sticky lg:top-28" />
          <div>
            <SectionHead eyebrow="Our founders" title={c("founders.name")} />
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
              <p>{c("founders.p1")}</p>
              <p>{c("founders.p2")}</p>
              <p>{c("founders.p3")}</p>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="ourService" className="bg-deep py-20 text-deep-foreground md:py-28">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead eyebrow="Our services" title={c("services.heading")} />
              <Link to="/ourPrograms" className="btn btn-on-deep">View all programs <ArrowUpRight className="size-4" /></Link>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {services.map(({ id, icon, title, body: text }) => { const Icon = serviceIcon(icon); return (
                <article key={id} className="card-lift flex flex-col rounded-3xl bg-card p-8 text-card-foreground">
                  <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="size-6" /></span>
                  <h3 className="mt-6 font-display text-2xl font-medium">{title}</h3>
                  <p className="mt-3 flex-1 leading-relaxed text-muted-foreground">{text}</p>
                  <Link to="/ourPrograms" hash={slugify(title)} className="mt-6 inline-flex items-center gap-1.5 font-semibold text-primary hover:gap-2.5 transition-all">Read more <ArrowRight className="size-4" /></Link>
                </article>
              ); })}
            </div>
            <dl className="mt-10 grid gap-6 rounded-3xl border border-deep-foreground/15 p-8 sm:grid-cols-3 md:p-10">
              {info.map(({ title, text }) => (
                <div key={title}>
                  <dt className="font-display text-xl font-medium text-accent">{title}</dt>
                  <dd className="mt-2 text-sm leading-relaxed opacity-85">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Team / Gallery */}
        <section id="Team" className="mx-auto max-w-7xl px-6 py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead eyebrow="Our team" title={c("team.heading")} />
            <a href="/gallery" className="btn btn-outline">Open the gallery <ArrowRight className="size-4" /></a>
          </div>
          <div className="mt-12 grid auto-rows-[180px] grid-cols-2 gap-4 md:auto-rows-[220px] md:grid-cols-4">
            {[
              ["3_3.jpg", "col-span-2 row-span-2"],
              [galleryPhoto(17), ""],
              [galleryPhoto(18), ""],
              [galleryPhoto(10), ""],
              [galleryPhoto(11), ""],
            ].map(([src, cls]) => (
              <img key={src} src={src && /^(https?:|\/)/.test(src) ? src : `${IMG}/${src}`} alt="Happy Haven community moment" loading="lazy" className={`h-full w-full rounded-2xl object-cover ${cls}`} />
            ))}
          </div>
        </section>

        {/* Herald + Contact */}
        <section className="mx-auto max-w-7xl px-6 pb-20 md:pb-28">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-border bg-card p-8 shadow-soft md:p-10">
              <p className="eyebrow">Our Herald</p>
              <h2 className="mt-3 font-display text-3xl font-medium">{c("herald.heading")}</h2>
              <p className="mt-3 text-muted-foreground">{c("herald.text")}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="/herald" className="btn btn-primary">Our Herald <ArrowRight className="size-4" /></a>
                {handbook && <a href={handbook.pdf_url} target="_blank" rel="noreferrer" className="btn btn-outline">Download {handbook.title.split(" · ")[0]}</a>}
              </div>
            </div>
            <div className="rounded-3xl bg-secondary p-8 md:p-10">
              <p className="eyebrow">Contact</p>
              <h2 className="mt-3 font-display text-3xl font-medium">{c("contact.heading")}</h2>
              <p className="mt-3 text-muted-foreground">{c("contact.text")}</p>
              <ul className="mt-6 space-y-3">
                <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-primary" />{c("contact.address")}</li>
                <li><a href={telHref(c("contact.phone"))} className="flex gap-3 hover:text-primary"><Phone className="size-5 text-primary" />{c("contact.phone")}</a></li>
                <li><a href={`mailto:${c("contact.email")}`} className="flex gap-3 hover:text-primary"><Mail className="size-5 text-primary" />{c("contact.email")}</a></li>
              </ul>
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section id="newsletter" className="mx-auto max-w-7xl px-6 pb-20 md:pb-28">
          <div className="grid items-center gap-8 rounded-3xl bg-deep p-8 text-deep-foreground md:grid-cols-[1fr_1.2fr] md:p-12">
            <div>
              <p className="eyebrow">Stay connected</p>
              <h2 className="mt-3 font-display text-3xl font-medium">{c("newsletter.heading")}</h2>
              <p className="mt-3 leading-relaxed opacity-85">
                {c("newsletter.text")}
              </p>
            </div>
            <NewsletterForm />
          </div>
        </section>

        {/* Supporters */}
        <section id="Supporters" className="border-y border-border py-14">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-6 md:flex-row md:justify-between">
            <p className="eyebrow">Our supporters</p>
            <div className="flex flex-wrap items-center justify-center gap-10 md:gap-16">
              {["macsp.png", "LAMCC.png", "ANCOR.png"].map((s) => (
                <img key={s} src={`${IMG}/${s}`} alt="Supporter logo" loading="lazy" className="h-14 w-auto object-contain" />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
