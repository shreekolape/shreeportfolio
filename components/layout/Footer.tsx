"use client";

import { usePathname } from "next/navigation";
import { contact as contactPage } from "@/content/contact";
import { site } from "@/content/site";
import { prefersReducedMotion } from "@/lib/typography";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { BladeEdge } from "@/components/blade/BladeEdge";
import { TextRise } from "@/components/type/TextRise";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { CtaLink } from "@/components/ui/CtaLink";
import { SmartLink } from "@/components/ui/SmartLink";
import { StatusLine } from "@/components/ui/StatusLine";
import { Wordmark } from "./Wordmark";

/** Build date, set in next.config.ts. */
const REV = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";
const YEAR = REV.slice(0, 4) || String(new Date().getFullYear());

/**
 * Shared footer, on every page: an ink band under a blade edge, laid out like
 * a drawing's title block: the call to action beside a ruled contact table,
 * the wordmark, and a base row.
 */
export function Footer() {
  const { footer } = site;
  const pathname = usePathname();
  const lenis = useLenis();
  if (pathname.startsWith("/dev")) return null;

  const toTop = () => {
    const instant = prefersReducedMotion();
    if (lenis && !instant) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
  };

  return (
    <footer data-band="ink" className="site-footer band-guides">
      <BladeEdge />
      <div className="wrap footer-bands">
        <section aria-labelledby="footer-cta-heading" className="sheet items-start gap-y-14">
          <div className="col-span-full lg:col-span-7">
            <TextRise id="footer-cta-heading" as="h2" text={footer.heading} className="footer-heading" />
            <div className="mt-8">
              <CtaLink href={footer.cta.href} label={footer.cta.label} cursor={site.cursor.sayHi} />
            </div>
            <StatusLine className="footer-status mt-6" />
          </div>
          <ContactTable />
        </section>

        <Wordmark />

        <div className="footer-base t-mono">
          <p>
            © {YEAR} · {footer.base.place}
          </p>
          <button type="button" onClick={toTop} data-sound="" className="footer-top t-mono">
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
            <SmartLink href={`mailto:${contact.email}`} data-sound="" className="info-link">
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
                <SmartLink href={s.href} data-sound="" className="info-link">
                  {s.label}
                </SmartLink>
              </span>
            ))}
          </dd>
        </div>
        <div className="info-row">
          <dt>{t.resume}</dt>
          <dd>
            <SmartLink href={contactPage.resume.href} download data-sound="" className="info-link">
              {t.resumeValue}
            </SmartLink>
          </dd>
        </div>
      </dl>
    </div>
  );
}
