import { getDemo, lab } from "@/content/lab";
import { site } from "@/content/site";
import { workPage } from "@/content/labels";
import { ogSize, renderOgImage } from "@/lib/ogImage";
import { labSheet } from "@/lib/sheets";

export const alt = lab.concept;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return lab.demos.map((d) => ({ slug: d.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const demo = getDemo((await params).slug);
  // The first word is the title, as on the page; the rest leads the line.
  const [first, ...rest] = (demo?.name ?? lab.heading).split(" ");
  return renderOgImage({
    kicker: demo ? `${lab.concept} · ${demo.industry} · ${site.brand.name}` : site.brand.name,
    title: first,
    subtitle: [rest.join(" "), demo?.idea ?? lab.line].filter(Boolean).join(" · "),
    sheet: demo ? `${workPage.sheetWord} ${labSheet(demo.slug)}` : undefined,
  });
}
