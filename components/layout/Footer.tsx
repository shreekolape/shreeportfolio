"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { notes } from "@/content/notes";
import { site } from "@/content/site";
import { pageInfo } from "@/lib/sheets";
import { SectionRule } from "@/components/grid/SectionRule";
import { Chip } from "@/components/ui/Chip";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { CtaLink } from "@/components/ui/CtaLink";
import { StatusLine } from "@/components/ui/StatusLine";
import { MarkupNote } from "@/components/type/MarkupNote";
import { OutlineFill } from "@/components/type/OutlineFill";

/** Build date, set in next.config.ts: the drawing's revision. */
const REV = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";

/** Shared footer, on every page: CTA, wordmark, links and the drawing's title block. */
export function Footer() {
  const { footer, contact } = site;
  const pathname = usePathname();
  if (pathname.startsWith("/dev")) return null;
  const { sheet } = pageInfo(pathname);

  return (
    <footer className="relative">
      <SectionRule />
      <div className="wrap pb-8 pt-24 sm:pt-32">
        <section aria-labelledby="footer-cta-heading">
          <OutlineFill id="footer-cta-heading" as="h2" text={footer.heading} className="t-display font-display font-bold" />

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-6">
            {/* Reveal wraps Magnetic so the two never fight over the same transform. */}
            <div data-reveal="">
              <CtaLink href={footer.cta.href} label={footer.cta.label} cursor={site.cursor.sayHi} />
            </div>
            {/* When the note wraps under the button (narrow screens), its arrow turns to point up at it. */}
            <MarkupNote note={notes.footerCta} className="max-sm:[&_svg]:rotate-[55deg]" />
          </div>

          <div data-reveal="" className="mt-10">
            <StatusLine />
          </div>
        </section>

        {/* Decorative: the name is already in the header. Outline to fill as it enters. */}
        <div aria-hidden="true" className="fit-box mt-20 sm:mt-28" style={{ "--fit-em": 12.8 } as CSSProperties}>
          <OutlineFill text={site.name} className="fit-text" />
        </div>

        <div className="sheet mt-10 items-end gap-y-10 border-t border-line pt-8">
          <div className="col-span-full grid gap-5 lg:col-span-7">
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-4">
              <li className="flex items-center gap-1.5">
                <Chip variant="link" href={`mailto:${contact.email}`} label={footer.emailLinkLabel} />
                <CopyEmailButton email={contact.email} ariaLabel={footer.copyEmailAriaLabel} copiedLabel={footer.copiedLabel} />
              </li>
              {contact.socials.map((social) => (
                <li key={social.label}>
                  <Chip variant="link" href={social.href} label={social.label} />
                </li>
              ))}
            </ul>
            <p className="t-mono normal-case text-muted">{footer.credit}</p>
          </div>
          <TitleBlock sheet={sheet} />
        </div>
      </div>
    </footer>
  );
}

/** The drawing's title block, like a real architectural sheet (bottom right, on the columns). */
function TitleBlock({ sheet }: { sheet: string | null }) {
  const t = site.footer.titleBlock;
  const cell = "flex flex-col gap-1 bg-paper-deep px-3 py-2.5";
  const label = "t-mono text-muted";
  const value = "t-mono text-ink";
  return (
    <dl
      aria-label={t.ariaLabel}
      className="col-span-full grid grid-cols-3 gap-px border border-line-strong bg-line-strong lg:col-span-5 lg:col-start-8"
    >
      <div className={`${cell} col-span-2`}>
        <dt className={label}>{t.drawnBy}</dt>
        <dd className={`${value} normal-case`}>{site.name}</dd>
      </div>
      <div className={cell}>
        <dt className={label}>{t.sheet}</dt>
        <dd className={value}>{sheet ?? "—"}</dd>
      </div>
      <div className={cell}>
        <dt className={label}>{t.location}</dt>
        <dd className={`${value} normal-case`}>{t.locationValue}</dd>
      </div>
      <div className={cell}>
        <dt className={label}>{t.rev}</dt>
        <dd className={value}>{REV}</dd>
      </div>
      <div className={cell}>
        <dt className={label}>{t.status}</dt>
        <dd className={`${value} chrome-ice-text font-medium`}>{t.statusValue}</dd>
      </div>
    </dl>
  );
}
