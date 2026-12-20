"use client";

import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { prefersReducedMotion } from "@/lib/typography";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { usePuneClock } from "@/hooks/usePuneClock";
import { BladeEdge } from "@/components/blade/BladeEdge";
import { EmberGlow } from "@/components/blade/EmberGlow";
import { TextRise } from "@/components/type/TextRise";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { CtaLink } from "@/components/ui/CtaLink";
import { SmartLink } from "@/components/ui/SmartLink";
import { Tagline } from "@/components/brand/Wordmark";
import { Wordmark } from "./Wordmark";

/**
 * Shared footer, on every page: an ink band under a blade edge, laid out like
 * a drawing's title block: the call to action beside a ruled contact table,
 * the wordmark, and a base row. Under the ink About page it is paper instead.
 */
export function Footer() {
  const { footer } = site;
  const pathname = usePathname();
  const lenis = useLenis();
  if (pathname.startsWith("/dev")) return null;
  const paper = pathname === "/about";

  const toTop = () => {
    const instant = prefersReducedMotion();
    if (lenis && !instant) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
  };

  return (
    <footer data-band={paper ? "paper" : "ink"} className="site-footer band-guides">
      <BladeEdge />
      {!paper && <EmberGlow />}
      <div className="wrap footer-bands">
        <section aria-labelledby="footer-cta-heading" className="sheet items-start gap-y-14">
          <div className="col-span-full lg:col-span-7">
            <p className="footer-aside t-mono">{footer.aside}</p>
            <TextRise id="footer-cta-heading" as="h2" text={footer.heading} className="footer-heading" />
            <p className="footer-tagline">
              <Tagline />
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <CtaLink href={footer.cta.href} label={footer.cta.label} cursor={site.cursor.sayHi} />
              <p className="footer-reply">{footer.reply}</p>
            </div>
          </div>
          <ContactTable />
        </section>

        <Wordmark tone={paper ? "paper" : "ink"} />

        <div className="footer-base t-mono">
          <FooterStatus />
          <button type="button" onClick={toTop} className="footer-top t-mono">
            {footer.backToTop}
          </button>
        </div>
      </div>
    </footer>
  );
}

/** The ruled contact table, like a title block's cells: label left, value right. */
function ContactTable() {
  const { footer, contact } = site;
  const t = footer.info;
  return (
    <div className="info-table col-span-full lg:col-span-5 lg:col-start-8">
      {[
        ["0%", "0%"],
        ["100%", "0%"],
        ["0%", "100%"],
        ["100%", "100%"],
      ].map(([left, top]) => (
        <span key={left + top} aria-hidden="true" className="reg-mark frame-mark" style={{ left, top }} />
      ))}
      <dl>
        <div className="info-row">
          <dt>{t.email}</dt>
          <dd className="flex items-center justify-end">
            <SmartLink href={`mailto:${contact.email}`} className="info-link">
              {footer.emailLinkLabel}
            </SmartLink>
            <CopyEmailButton email={contact.email} ariaLabel={footer.copyEmailAriaLabel} copiedLabel={footer.copiedLabel} />
          </dd>
        </div>
        <div className="info-row">
          <dt>{t.elsewhere}</dt>
          <dd>
            {contact.socials.map((s, i) => (
              <span key={s.label}>
                {i > 0 && <span className="text-muted"> · </span>}
                <SmartLink href={s.href} className="info-link">
                  {s.label}
                </SmartLink>
              </span>
            ))}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/**
 * The base row's status line: "PUNE 14:20 IST · Open for new projects ·
 * Replies within a day". The time is live in Pune (client-only, with its
 * width reserved, so the server HTML never holds a stale time and nothing
 * shifts when it appears). The availability pill follows site.availability.
 */
function FooterStatus() {
  const { base } = site.footer;
  const { status, bookedUntil } = site.availability;
  const time = usePuneClock();
  const booked = status === "booked";
  return (
    <p className="footer-status-line">
      <span suppressHydrationWarning>
        {base.place} <time className="footer-time">{time ?? "--:--"}</time> {base.zone}
      </span>
      <span aria-hidden="true">·</span>
      <span className="chip footer-pill">
        <span aria-hidden="true" className={`chip-dot ${booked ? "chip-dot-off" : ""}`} />
        {booked ? base.booked.replace("{date}", bookedUntil ?? "") : base.open}
      </span>
      <span aria-hidden="true">·</span>
      <span>{base.replies}</span>
    </p>
  );
}
