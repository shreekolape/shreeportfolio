import { projects } from "@/content/projects";
import { site } from "@/content/site";

/** The drawing set: Home 1, Work 2, About 3, Contact 4, case studies 5. */
export const SHEET_COUNT = 5;

export type PageInfo = { name: string; sheet: number | null };

const navLabel = (href: string) => site.nav.find((n) => n.href === href)?.label ?? "";

/** The page's display name (for the transition cover) and its sheet number (for the title block). */
export function pageInfo(pathname: string): PageInfo {
  const path = pathname.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  if (path === "/") return { name: site.home.label, sheet: 1 };
  if (path === "/work") return { name: navLabel("/work"), sheet: 2 };
  if (path === "/about") return { name: navLabel("/about"), sheet: 3 };
  if (path === "/contact") return { name: navLabel("/contact"), sheet: 4 };
  if (path.startsWith("/work/")) {
    const project = projects.find((p) => `/work/${p.slug}` === path);
    if (project) return { name: project.title, sheet: 5 };
  }
  return { name: "", sheet: null };
}
