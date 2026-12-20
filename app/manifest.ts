import type { MetadataRoute } from "next";
import { site } from "@/content/site";

/** The web app manifest: the brand's name and its icons (from `npm run brand`). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.brand.name,
    short_name: site.brand.name,
    description: site.brand.description,
    start_url: "/",
    display: "browser",
    background_color: "#f3f0ea",
    theme_color: "#f3f0ea",
    icons: [
      { src: "/brand/favicon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/brand/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
      { src: "/brand/mark-dark-1080.png", type: "image/png", sizes: "1080x1080" },
    ],
  };
}
