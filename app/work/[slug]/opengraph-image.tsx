import { getProject, projects } from "@/content/projects";
import { site } from "@/content/site";
import { workPage } from "@/content/labels";
import { ogSize, renderOgImage } from "@/lib/ogImage";
import { projectSheet } from "@/lib/sheets";

export const alt = "Project case study";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  return renderOgImage({
    kicker: project ? `${project.category} · ${site.brand.name}` : site.brand.name,
    title: project?.title ?? site.brand.name,
    subtitle: project?.oneLiner ?? site.pitch,
    sheet: project ? `${workPage.sheetWord} ${projectSheet(project.slug)}` : undefined,
  });
}
