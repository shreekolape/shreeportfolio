import { lab } from "@/content/lab";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export type PageInfo = { name: string; sheet: string | null };

const navLabel = (href: string) => site.nav.find((n) => n.href === href)?.label ?? "";

/** A project's sheet in the drawing set: 02.1, 02.2 … in project order. */
export function projectSheet(slug: string): string | null {
  const i = projects.findIndex((p) => p.slug === slug);
  return i < 0 ? null : `02.${i + 1}`;
}

/** A concept's sheet: 03.1, 03.2 … */
export function labSheet(slug: string): string | null {
  const i = lab.demos.findIndex((d) => d.slug === slug);
  return i < 0 ? null : `03.${i + 1}`;
}

/** The sheet after the last concept. */
export const nextLabSheet = `03.${lab.demos.length + 1}`;

/**
 * The drawing set: Home 01 (cover sheet), Work 02 (index of drawings), case
 * studies 02.x (detail drawings), Lab 03, concepts 03.x, About 04, Contact 05.
 * Used by page labels, the page transition and the footer's title block.
 */
export function pageInfo(pathname: string): PageInfo {
  const path = pathname.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  if (path === "/") return { name: site.home.label, sheet: "01" };
  if (path === "/work") return { name: navLabel("/work"), sheet: "02" };
  if (path === "/lab") return { name: navLabel("/lab"), sheet: "03" };
  if (path === "/about") return { name: navLabel("/about"), sheet: "04" };
  if (path === "/contact") return { name: navLabel("/contact"), sheet: "05" };
  const project = projects.find((p) => `/work/${p.slug}` === path);
  if (project) return { name: project.title, sheet: projectSheet(project.slug) };
  const demo = lab.demos.find((d) => `/lab/${d.slug}` === path);
  if (demo) return { name: demo.name, sheet: labSheet(demo.slug) };
  return { name: "", sheet: null };
}
