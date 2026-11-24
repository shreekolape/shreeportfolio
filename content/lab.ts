/**
 * The Lab: concept sites, always labelled as concepts. When a demo goes live,
 * set its `href` (its chip becomes a link) and its `cover`; until then the
 * cover is typographic, drawn in the demo's own palette.
 */
export type LabDemo = {
  slug: "kova" | "tvacha" | "tannabanna";
  name: string;
  industry: string;
  idea: string;
  /** Floods the whole section on hover. `accent` is for shapes only, never text. */
  palette: { bg: string; text: string; accent: string };
  href: string | null;
  cover: { src: string; alt: string } | null;
};

export const lab = {
  /** Followed by the count: "Concepts · 03 sites". */
  label: "Concepts",
  countWord: "sites",
  heading: "The Lab",
  line: "Concept sites I design and build to show what's possible for different industries.",
  comingSoon: "Demo launching soon",
  demos: [
    {
      slug: "kova",
      name: "KOVA Coffee Lab",
      industry: "Café",
      idea: "Coffee from 1,800 metres.",
      palette: { bg: "#0F0B09", text: "#F3E7D9", accent: "#FF6A2B" },
      href: null,
      cover: null,
    },
    {
      slug: "tvacha",
      name: "TVACHA Skin & Hair Clinic",
      industry: "Clinic",
      idea: "Science you can see, care you can feel.",
      palette: { bg: "#FAF8F5", text: "#12343B", accent: "#D98C8C" },
      href: null,
      cover: null,
    },
    {
      slug: "tannabanna",
      name: "TannaBanna",
      industry: "Fashion & textiles",
      idea: "Real cloth you can touch through the screen.",
      // Not confirmed yet: see CONTENT_TODO.md.
      palette: { bg: "#1E2A78", text: "#C9A227", accent: "#8E1F2F" },
      href: null,
      cover: null,
    },
  ] satisfies LabDemo[] as LabDemo[],
};
