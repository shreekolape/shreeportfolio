import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TypeSpecimen } from "@/components/type/dev/TypeSpecimen";

// Dev-only typography specimen for approving the type system. 404s outside
// development; /dev/ is disallowed in robots.ts and absent from the sitemap.
export const metadata: Metadata = { title: "Type (dev)", robots: { index: false, follow: false } };

export default function DevTypePage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <TypeSpecimen />;
}
