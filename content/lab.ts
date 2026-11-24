/**
 * The Lab: concept sites, always labelled as concepts. Each has its own page
 * at /lab/{slug}.
 */
export type LabPalette = {
  bg: string;
  text: string;
  /** For dots and lines only, never text. */
  accent: string;
};

export type LabDemo = {
  slug: string;
  name: string;
  industry: string;
  /** One line. */
  idea: string;
  mobileReady: boolean;
  video: string;
  poster: string;
  /** Floods the section on hover. A second palette cross-fades in after the first. */
  palettes: readonly LabPalette[];
};

export const lab = {
  /** Followed by the count: "Concepts · 03 sites". */
  label: "Concepts",
  countWord: "sites",
  heading: "The Lab",
  line: "Concept sites I design and build to show what's possible for different industries.",
  viewConcept: "View concept",
  mobileReady: "Mobile-ready",
  all: { label: "All concepts", href: "/lab" },
  /** Describes a demo's video loop, after its name. */
  videoLabel: "concept site, screen recording",
  demos: [
    {
      slug: "kova",
      name: "KOVA Coffee Lab",
      industry: "Café",
      idea: "Coffee from 1,800 metres.",
      mobileReady: true,
      video: "/lab/kova/hero.mp4",
      poster: "/lab/kova/poster.jpg",
      palettes: [{ bg: "#0F0B09", text: "#F3E7D9", accent: "#FF6A2B" }],
    },
    {
      slug: "tvacha",
      name: "TVACHA Skin & Hair Clinic",
      industry: "Clinic",
      idea: "Science you can see, care you can feel.",
      mobileReady: true,
      video: "/lab/tvacha/hero.mp4",
      poster: "/lab/tvacha/poster.jpg",
      palettes: [{ bg: "#FAF8F5", text: "#12343B", accent: "#D98C8C" }],
    },
    {
      slug: "tanna-banna",
      name: "TannaBanna",
      industry: "Fashion & textiles",
      idea: "Two threads. One cloth.",
      mobileReady: true,
      video: "/lab/tanna-banna/hero.mp4",
      poster: "/lab/tanna-banna/poster.jpg",
      // Tanna (near-black, zari gold, silk red), then Banna (acid lime, denim navy, hot pink).
      palettes: [
        { bg: "#1A1310", text: "#C9A227", accent: "#B3241F" },
        { bg: "#D6FF3A", text: "#22305E", accent: "#FF3EA5" },
      ],
    },
  ] satisfies LabDemo[] as LabDemo[],
};
