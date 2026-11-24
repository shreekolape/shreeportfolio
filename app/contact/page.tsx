import { contact } from "@/content/contact";
import { workPage } from "@/content/labels";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { pageInfo } from "@/lib/sheets";
import { WorkOrder } from "@/components/contact/WorkOrder";
import { PuneClock } from "@/components/contact/PuneClock";
import { SectionRule } from "@/components/grid/SectionRule";
import { PageTitle } from "@/components/type/PageTitle";
import { Chip } from "@/components/ui/Chip";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { StatusLine } from "@/components/ui/StatusLine";

export const metadata = pageMetadata({ title: "Contact", description: contact.subline, path: "/contact" });

/** Contact, "Work Order". */
export default function ContactPage() {
  const { email, socials } = site.contact;
  const { name, sheet } = pageInfo("/contact");

  return (
    <>
      <div className="page-top wrap pb-24 sm:pb-32">
        <PageTitle label={`${workPage.sheetWord} ${sheet} / ${name}`} title={contact.heading} />
        <div className="sheet mt-8">
          <p className="t-lead col-span-full text-muted md:col-span-6 lg:col-span-7">{contact.subline}</p>
        </div>
        <WorkOrder />
      </div>

      <section aria-label={contact.details}>
        <SectionRule />
        <div className="wrap sheet items-center gap-y-12 py-20 sm:py-24">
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
            <div>
              <Chip variant="link" href={contact.resume.href} download label={contact.resume.label} />
              <p className="t-mono mt-3 text-muted">{contact.resume.note}</p>
            </div>
          </div>
          <PuneClock label={contact.clock} className="col-span-full md:col-span-3 lg:col-span-4 lg:col-start-9" />
        </div>
      </section>
    </>
  );
}
