import { about } from "./about";
import { getProject } from "./projects";

const [understand, choose, show, stay] = about.howIWork;
const vivin = getProject("vivin");
if (!vivin) throw new Error("content/build.ts: the VIVIN project is missing");

/**
 * The Build: a business brief becoming a live website, in four stages. The
 * copy beside each stage is the "How I work" points, word for word; the notes
 * are VIVIN's real needs, from its case study.
 */
export const build = {
  /** Followed by the count: "The Build · 04 stages". */
  label: "The Build",
  countWord: "stages",
  heading: "From brief to live",
  figure: "Fig. 02 — The Build",
  stages: [
    { label: "Brief", ...understand },
    { label: "Wireframe", ...choose },
    { label: "Build", ...show },
    { label: "Live", ...stay },
  ],
  notes: ["2,000+ products", "Bulk Excel imports", "PDF catalogues", "Minimum orders & cartons"],
  /** Decorative ticker while the page is being built. */
  code: [
    "<Header />",
    "<Nav items={categories} />",
    "<Hero />",
    "<Grid columns={4}>",
    "  <ProductCard />",
    "  <ProductCard />",
    "  <ProductCard />",
    "  <ProductCard />",
    "</Grid>",
    "<Catalogue />",
    "<Cart />",
    "<Footer />",
    "npm run build",
    "deploy",
  ],
  stamp: "Live",
  cover: vivin.cover,
  link: { label: "See the VIVIN case study →", href: `/work/${vivin.slug}` },
} as const;
