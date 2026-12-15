import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Briefcase, Clock, Facebook, Instagram, Linkedin, LogIn, Mail, Menu, Phone, Wrench, X } from "lucide-react";
import { MaintenanceDialog } from "@/components/site/MaintenanceDialog";
import logo from "@/assets/logo.jpg";
import { useSite } from "@/lib/site";
import { telHref } from "@/lib/content";

export const SOCIALS = [
  { label: "Happy Haven on Facebook", href: "https://www.facebook.com/happyhavenllc", icon: Facebook },
  { label: "Happy Haven on LinkedIn", href: "https://www.linkedin.com/company/happy-haven-llc", icon: Linkedin },
  { label: "Happy Haven on Instagram", href: "https://www.instagram.com/happy_haven100/", icon: Instagram },
];

export const IMG = "https://happyhaven.info/wp-content/images";
export const ORIGIN = "https://happyhaven.info";
export const CAREERS = "https://recruitingbypaycor.com/career/CareerHome.action?clientId=8a7883c66cfa83b2016d1d3719b71f7c";

export const NAV = [
  { label: "Who we are", href: "/#Mission" },
  { label: "Founders", href: "/#founders" },
  { label: "Our Programs", href: "/ourPrograms" },
  { label: "Team", href: "/#Team" },
  { label: "Supporters", href: "/#Supporters" },
  { label: "Our Herald", href: "/herald" },
  { label: "Gallery", href: "/gallery" },
];

export function Header() {
  const { c } = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-colors ${scrolled ? "border-b border-border bg-background/90 backdrop-blur" : "bg-background"}`}>
      <div className="hidden border-b border-border bg-deep text-deep-foreground md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-xs">
          <div className="flex items-center gap-6">
            <a href={telHref(c("contact.phone"))} className="inline-flex items-center gap-1.5 hover:text-accent"><Phone className="size-3.5" />{c("contact.phone")}</a>
            <a href={`mailto:${c("contact.email")}`} className="inline-flex items-center gap-1.5 hover:text-accent"><Mail className="size-3.5" />{c("contact.email")}</a>
            <span className="inline-flex items-center gap-1.5 opacity-80"><Clock className="size-3.5" />{c("contact.hours")}</span>
          </div>
          <div className="flex items-center gap-5">
            <a href={`${ORIGIN}:2096/`} className="hover:text-accent">Staff e-mail</a>
            <a href={`${ORIGIN}/service-portal/auth-login`} className="hover:text-accent">Service portal</a>
            <MaintenanceDialog><button className="hover:text-accent">Maintenance portal</button></MaintenanceDialog>
            <span className="flex items-center gap-3 border-l border-deep-foreground/20 pl-5">
              {SOCIALS.map(({ label, href, icon: Icon }) => (
                <a key={href} href={href} target="_blank" rel="noreferrer" aria-label={label} className="hover:text-accent"><Icon className="size-4" /></a>
              ))}
            </span>
          </div>
        </div>
      </div>
      <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <a href="/" className="flex items-center gap-2.5">
          <img src={logo} alt="Happy Haven logo" className="h-11 w-auto rounded-lg" />
          <span className="font-display text-xl font-semibold tracking-tight">Happy Haven</span>
        </a>
        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <li key={n.label}>
              {n.href === "/ourPrograms" ? <Link to="/ourPrograms" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">{n.label}</Link> : <a href={n.href} className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">{n.label}</a>}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a href={CAREERS} className="btn btn-primary hidden sm:inline-flex">Apply to work with us</a>
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu" className="grid size-11 place-items-center rounded-full border border-border lg:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-border bg-background lg:hidden">
          <ul className="mx-auto grid max-w-7xl gap-1 px-6 py-4">
            {NAV.map((n) => (
              <li key={n.label}>{n.href === "/ourPrograms" ? <Link onClick={() => setOpen(false)} to="/ourPrograms" className="block rounded-lg px-3 py-3 font-medium hover:bg-secondary">{n.label}</Link> : <a onClick={() => setOpen(false)} href={n.href} className="block rounded-lg px-3 py-3 font-medium hover:bg-secondary">{n.label}</a>}</li>
            ))}
            <li><a href={`${ORIGIN}/service-portal/auth-login`} className="block rounded-lg px-3 py-3 font-medium hover:bg-secondary">Service portal</a></li>
            <li><MaintenanceDialog><button className="w-full rounded-lg px-3 py-3 text-left font-medium hover:bg-secondary">Maintenance portal</button></MaintenanceDialog></li>
            <li><a href={`${ORIGIN}:2096/`} className="block rounded-lg px-3 py-3 font-medium hover:bg-secondary">Staff e-mail</a></li>
            <li className="pt-2"><a href={CAREERS} className="btn btn-primary w-full">Apply to work with us</a></li>
          </ul>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { c } = useSite();
  return (
      <footer className="bg-deep text-deep-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
          <div className="md:col-span-1">
            <p className="font-display text-2xl font-semibold">Happy Haven</p>
            <p className="mt-3 text-sm leading-relaxed opacity-80">{c("footer.about")}</p>
            <div className="mt-5 flex items-center gap-3">
              {SOCIALS.map(({ label, href, icon: Icon }) => (
                <a key={href} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full border border-deep-foreground/25 transition hover:border-accent hover:text-accent"><Icon className="size-4" /></a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Our services</h3>
            <ul className="mt-4 space-y-2 text-sm opacity-80">
              <li><Link to="/ourPrograms" hash="group-home-living" className="hover:text-accent">Residential</Link></li>
              <li><Link to="/ourPrograms" hash="shared-living" className="hover:text-accent">Shared Living</Link></li>
              <li><Link to="/ourPrograms" hash="integrated-employment-services" className="hover:text-accent">Employment</Link></li>
              <li><Link to="/ourPrograms" hash="community-inclusion" className="hover:text-accent">Community Inclusion</Link></li>
              <li><Link to="/ourPrograms" hash="high-risk-behavioral-support" className="hover:text-accent">Behavioral Support</Link></li>
              <li><Link to="/ourPrograms" className="hover:text-accent">All programs</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Contact us</h3>
            <ul className="mt-4 space-y-2 text-sm opacity-80">
              <li>{c("contact.address")}</li>
              <li><a href={telHref(c("contact.phone"))} className="hover:text-accent">{c("contact.phone")}</a></li>
              <li><a href={`mailto:${c("contact.email")}`} className="hover:text-accent">{c("contact.email")}</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Quick links</h3>
            <ul className="mt-4 space-y-2 text-sm opacity-80">
              <li><a href="/#top" className="hover:text-accent">Home</a></li>
              <li><a href="/#Mission" className="hover:text-accent">Who we are</a></li>
              <li><a href="/#Mission" className="hover:text-accent">Our values</a></li>
              <li><MaintenanceDialog><button className="inline-flex items-center gap-1.5 hover:text-accent"><Wrench className="size-3.5" />Maintenance portal</button></MaintenanceDialog></li>
              <li><a href={CAREERS} className="inline-flex items-center gap-1.5 hover:text-accent"><Briefcase className="size-3.5" />Apply to work with us</a></li>
              <li><a href={`${ORIGIN}/service-portal/auth-login`} className="inline-flex items-center gap-1.5 hover:text-accent"><LogIn className="size-3.5" />Service portal</a></li>
              <li><Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-accent"><Wrench className="size-3.5" />Staff portal</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-deep-foreground/15">
          <p className="mx-auto max-w-7xl px-6 py-6 text-xs opacity-70">© Happyhaven. All rights reserved. Proudly designed by <a href="https://spacewave.rw" className="underline hover:text-accent">spaceWave Technologies LLC</a>.</p>
        </div>
      </footer>
  );
}
