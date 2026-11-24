import type { Metadata } from "next";
import { notFoundPage } from "@/content/labels";
import { BlankSheet } from "@/components/ui/BlankSheet";
import { PageTitle } from "@/components/type/PageTitle";
import { Chip } from "@/components/ui/Chip";

export const metadata: Metadata = { title: notFoundPage.title, robots: { index: false } };

/** 404: a drawing of nothing, with the code hidden under the Lens. */
export default function NotFound() {
  return (
    <div className="page-top wrap pb-24 sm:pb-32">
      <PageTitle label={notFoundPage.label} title={notFoundPage.heading} />
      <BlankSheet code={notFoundPage.code} dimensions={notFoundPage.dimensions} />
      <Chip variant="link" href={notFoundPage.link.href} label={notFoundPage.link.label} className="mt-12" />
    </div>
  );
}
