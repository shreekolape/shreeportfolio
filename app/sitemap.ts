import type { MetadataRoute } from "next";
import { lab } from "@/content/lab";
import { projects } from "@/content/projects";
import { siteUrl } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    "/work",
    "/lab",
    "/about",
    "/contact",
    ...projects.map((p) => `/work/${p.slug}`),
    ...lab.demos.map((d) => `/lab/${d.slug}`),
  ];
  return routes.map((path) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path.split("/").length > 2 ? 0.7 : 0.8,
  }));
}
