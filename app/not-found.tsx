import type { Metadata } from "next";
import { notFoundPage } from "@/content/labels";
import { PageTitle } from "@/components/type/PageTitle";
import { TransitionLink } from "@/components/transitions/TransitionLink";

export const metadata: Metadata = { title: notFoundPage.title, robots: { index: false } };

/** 404: the code, big, in the wordmark gradient; one line; a way home. */
export default function NotFound() {
  return (
    <div className="page-top wrap pb-24 sm:pb-32">
      <PageTitle title={notFoundPage.code} />
      <p className="t-lead mt-10 text-ink-2">{notFoundPage.line}</p>
      <TransitionLink href={notFoundPage.link.href} data-sound="" className="text-link mt-6 inline-flex">
        {notFoundPage.link.label}
      </TransitionLink>
    </div>
  );
}
