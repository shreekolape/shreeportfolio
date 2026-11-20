"use client";

import { usePathname } from "next/navigation";
import { notes } from "@/content/notes";
import { site } from "@/content/site";
import { SHEET_COUNT, pageInfo } from "@/lib/sheets";
import { Magnetic } from "@/components/ui/Magnetic";
import { SmartLink } from "@/components/ui/SmartLink";
import { StatusLine } from "@/components/ui/StatusLine";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { MarkupNote } from "@/components/type/MarkupNote";
import { OutlineFill } from "@/components/type/OutlineFill";

const linkClass = "link-underline text-muted transition-colors hover:text-ink";

/** Build date, set in next.config.ts: the drawing's revision. */
const REV = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";

/** Shared footer, on every page: CTA, wordmark, links and the drawing's title block. */
export function Footer() {
  const { footer, contact } = site;
  const pathname = usePathname();
  if (pathname.startsWith("/dev")) return null;
  const { sheet } = pageInfo(pathname);

  return (
    <footer className="relative border-t border-line">
      <div className="px-4 pb-8 pt-24 sm:px-8 sm:pt-32">
        <section aria-labelledby="footer-cta-heading">
          <OutlineFill id="footer-cta-heading" as="h2" text={footer.heading} className="t-display font-display font-bold" />

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-6">
            {/* Reveal wraps Magnetic so the two never fight over the same transform. */}
            <div data-reveal="">
              <Magnetic strength={0.4}>
                <TransitionLink
                  href={footer.cta.href}
                  data-cursor={site.cursor.sayHi}
                  data-sound=""
                  className="group relative inline-flex h-16 items-center overflow-hidden rounded-full border border-ink px-10 text-lg font-medium text-ink transition-[color,border-color] duration-300 hover:border-transparent hover:text-paper-deep focus-visible:border-transparent focus-visible:text-paper-deep sm:h-20 sm:px-12 sm:text-xl"
                >
                  {/* Primary hover: the chrome-ice "live" fill. */}
                  <span
                    aria-hidden="true"
                    className="chrome-ice absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                  <span className="relative">{footer.cta.label}</span>
                </TransitionLink>
              </Magnetic>
            </div>
            {/* When the note wraps under the button (narrow screens), its arrow turns to point up at it. */}
            <MarkupNote note={notes.footerCta} className="max-sm:[&_svg]:rotate-[55deg]" />
          </div>

          <div data-reveal="" className="mt-10">
            <StatusLine />
          </div>
        </section>

        <Wordmark />

        <div className="mt-10 grid gap-10 border-t border-line pt-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="grid gap-4">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <li className="flex items-center gap-1.5">
                <SmartLink href={`mailto:${contact.email}`} data-sound="" className={linkClass}>
                  {footer.emailLinkLabel}
                </SmartLink>
                <CopyEmailButton email={contact.email} ariaLabel={footer.copyEmailAriaLabel} copiedLabel={footer.copiedLabel} />
              </li>
              {contact.socials.map((social) => (
                <li key={social.label}>
                  <SmartLink href={social.href} data-sound="" className={linkClass}>
                    {social.label}
                  </SmartLink>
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

/**
 * "SHREE KOLAPE" in Syne 800, spanning the content width edge to edge on one
 * line: its size comes from the container's width (see `.wordmark`). Goes
 * from outline to fill as it enters. Decorative: the name is already in the header.
 */
function Wordmark() {
  return (
    <div aria-hidden="true" className="wordmark-box mt-20 sm:mt-28">
      <OutlineFill text={site.name} className="wordmark font-display font-extrabold uppercase" />
    </div>
  );
}

/** The drawing's title block, like a real architectural sheet (bottom right). */
function TitleBlock({ sheet }: { sheet: number | null }) {
  const t = site.footer.titleBlock;
  const cell = "flex flex-col gap-1 bg-paper-deep px-3 py-2.5";
  const label = "t-mono text-muted";
  const value = "t-mono text-ink";
  return (
    <dl aria-label={t.ariaLabel} className="grid grid-cols-3 gap-px border border-line-strong bg-line-strong lg:min-w-[26rem]">
      <div className={`${cell} col-span-2`}>
        <dt className={label}>{t.drawnBy}</dt>
        <dd className={`${value} normal-case`}>{site.name}</dd>
      </div>
      <div className={cell}>
        <dt className={label}>{t.sheet}</dt>
        <dd className={`${value} tabular-nums`}>
          {sheet ?? "—"} {t.of} {SHEET_COUNT}
        </dd>
      </div>
      <div className={cell}>
        <dt className={label}>{t.location}</dt>
        <dd className={`${value} normal-case`}>{t.locationValue}</dd>
      </div>
      <div className={cell}>
        <dt className={label}>{t.rev}</dt>
        <dd className={`${value} tabular-nums`}>{REV}</dd>
      </div>
      <div className={cell}>
        <dt className={label}>{t.status}</dt>
        <dd className={`${value} chrome-ice-text font-medium`}>{t.statusValue}</dd>
      </div>
    </dl>
  );
}
