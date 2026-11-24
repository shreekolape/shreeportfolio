import { getDemo, lab } from "@/content/lab";
import { site } from "@/content/site";
import { ogSize, renderOgImage } from "@/lib/ogImage";

export const alt = lab.concept;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return lab.demos.map((d) => ({ slug: d.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const demo = getDemo((await params).slug);
  return renderOgImage({
    kicker: `${lab.concept} · ${site.name}`,
    title: demo?.name ?? lab.heading,
    subtitle: demo?.idea ?? lab.line,
  });
}
