import { contact } from "@/content/contact";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { turnstileKeys } from "@/lib/turnstile";
import { FitFinder } from "@/components/contact/FitFinder";
import { WorkOrder } from "@/components/contact/WorkOrder";
import { PuneClock } from "@/components/contact/PuneClock";
import { SectionRule } from "@/components/grid/SectionRule";
import { AccentText } from "@/components/type/AccentText";
import { PageTitle } from "@/components/type/PageTitle";
import { Chip } from "@/components/ui/Chip";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { StatusLine } from "@/components/ui/StatusLine";

export const metadata = pageMetadata({ title: "Contact", description: contact.description, path: "/contact" });

/** Contact: the intro, the fit finder (#fit), then the call request (#call), and the direct details. */
export default function ContactPage() {
  const { email, socials } = site.contact;
  const { intro } = contact;

  return (
    <>
      <div className="page-top wrap pb-24 sm:pb-32">
        <PageTitle title={contact.heading} decorative />
        <div className="sheet mt-8">
          <div className="col-span-full lg:col-span-8">
            <h1 className="contact-h1">
              <AccentText text={intro.heading} />
            </h1>
            <p className="contact-line">{intro.line}</p>
            <a href={intro.skip.href} className="cta-text mt-6">
              <span className="cta-text-label">{intro.skip.label}</span>
              <span aria-hidden="true" className="cta-text-arrow">
                {intro.skip.arrow}
              </span>
            </a>
          </div>
          <div className="col-span-full lg:col-span-8">
            <FitFinder />
          </div>
        </div>
        <section id="call" tabIndex={-1} aria-label="Call request" className="outline-none">
          <WorkOrder turnstileSiteKey={turnstileKeys()?.siteKey} />
        </section>
      </div>

      <section aria-label={contact.details}>
        <SectionRule />
        <div className="wrap sheet items-center section-y gap-y-12">
          <div className="col-span-full grid gap-8 md:col-span-5 lg:col-span-7">
            <StatusLine />
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-4">
              <li className="flex items-center gap-1.5">
                <Chip variant="link" href={`mailto:${email}`} label={site.footer.emailLinkLabel} data-cursor={site.cursor.sayHi} />
                <CopyEmailButton email={email} ariaLabel={site.footer.copyEmailAriaLabel} copiedLabel={site.footer.copiedLabel} />
              </li>
              {socials.map((s) => (
                <li key={s.label}>
                  <Chip variant="link" href={s.href} label={s.label} />
                </li>
              ))}
            </ul>
          </div>
          <PuneClock label={contact.clock} className="col-span-full md:col-span-3 lg:col-span-4 lg:col-start-9" />
        </div>
      </section>
    </>
  );
}
