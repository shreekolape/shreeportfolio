"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { contact as contactPage } from "@/content/contact";
import { notes } from "@/content/notes";
import { site } from "@/content/site";
import { pageInfo } from "@/lib/sheets";
import { SectionRule } from "@/components/grid/SectionRule";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { CtaLink } from "@/components/ui/CtaLink";
import { SmartLink } from "@/components/ui/SmartLink";
import { StatusLine } from "@/components/ui/StatusLine";
import { MarkupNote } from "@/components/type/MarkupNote";
import { OutlineFill } from "@/components/type/OutlineFill";
import { Wordmark } from "./Wordmark";

/** Build date, set in next.config.ts: the drawing's revision. */
const REV = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";

/**
 * Shared footer, on every page: the call to action, quiet links, the wordmark,
 * and a one-row title block.
 */
export function Footer() {
  const { footer, contact } = site;
  const pathname = usePathname();
  const ctaRef = useRef<HTMLDivElement>(null);
  if (pathname.startsWith("/dev")) return null;
  const { sheet } = pageInfo(pathname);
  const t = footer.titleBlock;
  const links = [...contact.socials, { label: contactPage.resume.label, href: contactPage.resume.href, download: true }];

  return (
    <footer className="relative">
      <SectionRule />
      <div className="wrap section-y !pb-10">
        <section aria-labelledby="footer-cta-heading">
          <OutlineFill id="footer-cta-heading" as="h2" live text={footer.heading} className="t-display font-display font-bold" />
          <div className="mt-14 flex flex-wrap items-center gap-x-28 gap-y-16">
            {/* The note measures this box, so it never moves. */}
            <div ref={ctaRef}>
              <CtaLink href={footer.cta.href} label={footer.cta.label} cursor={site.cursor.sayHi} />
            </div>
            <MarkupNote note={notes.footerCta} targetRef={ctaRef} />
          </div>
          <div data-reveal="" className="mt-14">
            <StatusLine className="[&_time]:text-muted" />
          </div>
        </section>

        <div className="mt-[clamp(3rem,6vw,5rem)] flex flex-wrap justify-between gap-x-12 gap-y-4 border-b border-line pb-6">
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-2">
            <li className="flex items-center gap-2">
              <SmartLink href={`mailto:${contact.email}`} data-sound="" className="quiet-link">
                {footer.emailLinkLabel}
              </SmartLink>
              <CopyEmailButton email={contact.email} ariaLabel={footer.copyEmailAriaLabel} copiedLabel={footer.copiedLabel} />
            </li>
            {links.map((link) => (
              <li key={link.label}>
                <SmartLink href={link.href} data-sound="" download={"download" in link ? true : undefined} className="quiet-link">
                  {link.label}
                </SmartLink>
              </li>
            ))}
          </ul>
          <nav aria-label={footer.navLabel}>
            <ul className="flex flex-wrap items-center gap-x-7 gap-y-2">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <SmartLink href={item.href} data-sound="" aria-current={pathname === item.href ? "page" : undefined} className="quiet-link">
                    {item.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-[clamp(3rem,6vw,5rem)]">
          <Wordmark />
        </div>

        <dl aria-label={t.ariaLabel} className="t-mono mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-6 text-muted">
          <Cell label={t.sheet} value={sheet ?? "—"} />
          <Cell label={t.location} hideLabel value={t.locationValue} />
          <Cell label={t.rev} value={REV} />
          <Cell label={t.status} value={t.statusValue} />
        </dl>
      </div>
    </footer>
  );
}

function Cell({ label, value, hideLabel }: { label: string; value: string; hideLabel?: boolean }) {
  return (
    <div className="title-cell">
      <dt className={hideLabel ? "sr-only" : ""}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
