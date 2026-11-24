import { projects } from "@/content/projects";
import { site } from "@/content/site";

export type PageInfo = { name: string; sheet: string | null };

const navLabel = (href: string) => site.nav.find((n) => n.href === href)?.label ?? "";

/** A project's sheet in the drawing set: 02.1, 02.2 … in project order. */
export function projectSheet(slug: string): string | null {
  const i = projects.findIndex((p) => p.slug === slug);
  return i < 0 ? null : `02.${i + 1}`;
}

/**
 * The drawing set: Home 01 (cover sheet), Work 02 (index of drawings), case
 * studies 02.x (detail drawings), About 03, Contact 04. Used by the page
 * transition and the footer's title block.
 */
export function pageInfo(pathname: string): PageInfo {
  const path = pathname.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  if (path === "/") return { name: site.home.label, sheet: "01" };
  if (path === "/work") return { name: navLabel("/work"), sheet: "02" };
  if (path === "/about") return { name: navLabel("/about"), sheet: "03" };
  if (path === "/contact") return { name: navLabel("/contact"), sheet: "04" };
  const project = projects.find((p) => `/work/${p.slug}` === path);
  if (project) return { name: project.title, sheet: projectSheet(project.slug) };
  return { name: "", sheet: null };
}
