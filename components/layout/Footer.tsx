"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { contact as contactPage } from "@/content/contact";
import { site } from "@/content/site";
import { pageInfo } from "@/lib/sheets";
import { formatPuneClock } from "@/lib/time";
import { prefersReducedMotion } from "@/lib/typography";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { CtaLink } from "@/components/ui/CtaLink";
import { SmartLink } from "@/components/ui/SmartLink";
import { StatusLine } from "@/components/ui/StatusLine";
import { OutlineFill } from "@/components/type/OutlineFill";
import { Wordmark } from "./Wordmark";
import { BladeEdge } from "@/components/blade/BladeEdge";

/** Build date, set in next.config.ts: the drawing's revision. */
const REV = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";
const YEAR = REV.slice(0, 4) || String(new Date().getFullYear());

/**
 * Shared footer, on every page, laid out like a drawing's title block: the
 * call to action beside a ruled info table, the wordmark, and a base row.
 */
export function Footer() {
  const { footer } = site;
  const pathname = usePathname();
  const lenis = useLenis();
  if (pathname.startsWith("/dev")) return null;
  const { sheet } = pageInfo(pathname);

  const toTop = () => {
    const instant = prefersReducedMotion();
    if (lenis && !instant) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
  };

  return (
    <footer data-band="ink" className="site-footer band-guides">
      <BladeEdge />
      <FooterGrid />
      <div className="wrap footer-bands">
        <section aria-labelledby="footer-cta-heading" className="sheet items-start gap-y-14">
          <div className="col-span-full lg:col-span-7">
            <OutlineFill id="footer-cta-heading" as="h2" text={footer.heading} className="footer-heading font-medium" />
            <div className="mt-10">
              <CtaLink href={footer.cta.href} label={footer.cta.label} cursor={site.cursor.sayHi} className="cta-std" />
            </div>
            <div data-reveal="" className="mt-8">
              <StatusLine className="[&_time]:text-muted" />
            </div>
          </div>
          <InfoTable />
        </section>

        <Wordmark />

        <div className="footer-base">
          <p className="t-mono text-muted">
            © {YEAR} · {footer.base.sheet} {sheet ?? "—"} · {footer.base.rev} {REV} · {footer.base.live}
          </p>
          <button type="button" onClick={toTop} data-sound="" className="footer-top t-mono">
            {footer.backToTop}
          </button>
        </div>
      </div>
    </footer>
  );
}

/** The ruled info table, like a title block's cells: label left, value right. */
function InfoTable() {
  const { footer, contact } = site;
  const t = footer.info;
  const time = usePuneTime();
  return (
    <div className="info-table col-span-full lg:col-span-4 lg:col-start-9">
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
          <dt>{t.availability}</dt>
          <dd>{t.availabilityValue}</dd>
        </div>
        <div className="info-row">
          <dt>{t.localTime}</dt>
          <dd className="tabular-nums" suppressHydrationWarning>
            {t.localTimePlace} · {time}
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

/** "14:05" in Pune, kept live; "--:--" until the browser has the time. */
function usePuneTime(): string {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = requestAnimationFrame(tick);
    const id = window.setInterval(tick, 10_000);
    return () => {
      cancelAnimationFrame(first);
      window.clearInterval(id);
    };
  }, []);
  return now ? formatPuneClock(now) : "--:--";
}

/** The blueprint grid inside the panel, at half its usual strength. */
function FooterGrid() {
  return (
    <div aria-hidden="true" className="footer-grid">
      <div className="wrap h-full">
        <div className="sheet cols-only h-full">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
