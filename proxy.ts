import { NextResponse, type NextRequest } from "next/server";
import { lab } from "@/content/lab";
import { projects } from "@/content/projects";

const slugs: Record<string, ReadonlySet<string>> = {
  work: new Set(projects.map((p) => p.slug)),
  lab: new Set(lab.demos.map((d) => d.slug)),
};

/**
 * Unknown /work/<slug> and /lab/<slug> URLs would otherwise stream the 404 UI
 * with a 200 status (Partial Prerendering sends the shell first). Checking the
 * slug here, before rendering, lets them return a real 404.
 */
export function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  const page = slug?.startsWith("opengraph-image");
  if (slug && !page && !slugs[section]?.has(slug)) {
    return NextResponse.rewrite(new URL("/_unknown-project", request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/work/:slug", "/lab/:slug"],
};
