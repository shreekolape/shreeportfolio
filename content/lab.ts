/**
 * The Lab: concept sites, always labelled as concepts. Each has its own page
 * at /lab/{slug}. When a demo goes online, set its `liveUrl`: the "launching
 * soon" chips become links to it.
 */
export type LabPalette = {
  bg: string;
  text: string;
  /** For dots and lines only, never text. */
  accent: string;
};

/** A screenshot in public/lab/{slug}/gallery/, without its extension. */
export type LabShot = { file: string; caption: string };

export type LabMoment = { title: string; body: string; shots: readonly LabShot[] };

export type LabOwnerTool = {
  title: string;
  body?: string;
  /** Null when it has no phase of its own. */
  phase: number | null;
  file: string;
};

export type LabDemo = {
  slug: string;
  /** The first word is the big title on its page; the rest is set under it. */
  name: string;
  /** Where a long first word breaks on phones. */
  titleLines?: readonly string[];
  industry: string;
  /** One line. */
  idea: string;
  intro: string;
  moments: readonly LabMoment[];
  ownerTools: readonly LabOwnerTool[];
  gallery: readonly LabShot[];
  stack: readonly string[];
  mobileReady: boolean;
  liveUrl: string | null;
  video: string;
  poster: string;
  /** Used lightly on its own page (dots and lines, never text). */
  accent: string;
  /** Floods the section on hover. A second palette cross-fades in after the first. */
  palettes: readonly LabPalette[];
};

const stack = ["React", "TypeScript", "Three.js", "GSAP", "Tailwind CSS"] as const;

export const lab = {
  /** Home section head: "02 / The Lab", the line as its heading, the count at the right. */
  label: "The Lab",
  /** The giant title across the home section (its <h2>); the label row lists the demos. */
  title: "Lab",
  countWord: "demos",
  heading: "The Lab",
  line: "Concept sites I design and build to show what's *possible* for different industries.",
  /** Under the line on the home page. */
  intro: "Concepts I built to show what your brand could look like.",
  viewConcept: "View concept",
  mobileReady: "Mobile-ready",
  all: { label: "All concepts", href: "/lab" },
  /** Describes a demo's video loop, after its name. */
  videoLabel: "concept site, screen recording",
  concept: "Concept demo",
  liveSoon: "Live demo launching soon",
  openLive: "Open live demo ↗",

  /** The index at /lab. */
  index: {
    heading: "Lab",
    intro:
      "Concept sites I design and build to show what's possible for different industries. Each one is a working demo, with the business tools I can add next.",
    next: { title: "Next in the Lab", text: "New concept in progress." },
  },

  /** Concept pages. */
  page: {
    idea: "The idea",
    moments: { label: "Walkthrough", heading: "Signature *moments*" },
    moment: ["moment", "moments"],
    owner: { label: "For the owner", heading: "What I can build *next* for a business like this." },
    comingSoon: "Coming soon",
    phase: "Phase",
    sample: "Sample data",
    gallery: "Gallery",
    cta: { heading: "Want one for your business?", label: "See how I can help", href: "/contact#fit" },
    next: "Next concept",
  },

  demos: [
    {
      slug: "kova",
      name: "KOVA Coffee Lab",
      industry: "Café",
      idea: "Coffee from 1,800 metres.",
      intro:
        "A specialty café website built around where the coffee comes from. Visitors follow the beans from the Baba Budangiri hills at 1,800 m, down to Pune and into the cup, so they feel the craft before they order. Under the story sits everything a café actually needs: a clear menu, live opening hours and an easy way to find the place.",
      moments: [
        {
          title: "The Descent",
          body: "A live altimeter counts down from 1,800 m to 0 m as you scroll through each stage of the journey.",
          shots: [{ file: "02-altimeter", caption: "The Descent" }],
        },
        {
          title: "Every layer, measured",
          body: "Signature drinks drawn to scale, with every layer labelled in millilitres.",
          shots: [{ file: "03-signature-drinks", caption: "Every layer, measured" }],
        },
        {
          title: "Menu and tray",
          body: "A filterable menu with a demo order tray, ready for WhatsApp ordering.",
          shots: [
            { file: "05-menu", caption: "Menu" },
            { file: "06-tray", caption: "Tray" },
          ],
        },
        {
          title: "Visit",
          body: "Live open or closed status in Pune time, today's hours highlighted and an illustrated map.",
          shots: [{ file: "07-visit-map", caption: "Visit" }],
        },
      ],
      ownerTools: [
        { title: "WhatsApp AI Ordering Agent", phase: 2, file: "08-whatsapp-agent" },
        { title: "9 PM Owner Summary", phase: 4, file: "09-owner-summary" },
      ],
      gallery: [
        { file: "01-hero", caption: "Hero" },
        { file: "04-the-space", caption: "The space" },
        { file: "10-footer", caption: "Footer" },
      ],
      stack,
      mobileReady: true,
      liveUrl: null,
      video: "/lab/kova/hero.mp4",
      poster: "/lab/kova/poster.jpg",
      accent: "#FF6A2B",
      palettes: [{ bg: "#0F0B09", text: "#F3E7D9", accent: "#FF6A2B" }],
    },
    {
      slug: "tvacha",
      name: "TVACHA Skin & Hair Clinic",
      industry: "Clinic",
      idea: "Science you can see, care you can feel.",
      intro:
        "A dermatology clinic website designed around patient trust. Credentials come first, patients browse by the concern they actually have instead of treatment names, every treatment shows a starting price, and booking takes under a minute without a phone call.",
      moments: [
        {
          title: "The Depth Story",
          body: "A skin-depth gauge shows which treatment works at which layer of the skin as you scroll.",
          shots: [{ file: "02-depth-story", caption: "The Depth Story" }],
        },
        {
          title: "Concern-first treatments",
          body: "13 treatments, filterable by concern, with sample starting prices.",
          shots: [{ file: "03-treatments", caption: "Concern-first treatments" }],
        },
        {
          title: "Booking in five steps",
          body: "A guided booking flow with a live appointment summary beside it.",
          shots: [{ file: "04-booking", caption: "Booking in five steps" }],
        },
      ],
      ownerTools: [
        { title: "The Smart Clinic Toolkit rollout", phase: null, file: "05-clinic-toolkit" },
        { title: "Live Token Queue", phase: 3, file: "06-token-queue" },
      ],
      gallery: [{ file: "01-hero", caption: "Hero" }],
      stack,
      mobileReady: true,
      liveUrl: null,
      video: "/lab/tvacha/hero.mp4",
      poster: "/lab/tvacha/poster.jpg",
      accent: "#D98C8C",
      palettes: [{ bg: "#FAF8F5", text: "#12343B", accent: "#D98C8C" }],
    },
    {
      slug: "tanna-banna",
      name: "TannaBanna",
      titleLines: ["Tanna", "Banna"],
      industry: "Fashion & textiles",
      idea: "Two threads. One cloth.",
      intro:
        "One brand speaking to two generations. Tanna is handloom heritage (Banarasi, Paithani, Kanjivaram) and Banna is GenZ streetwear (denim, co-ords, indo-western). A single switch turns the whole site inside out, from silk to stickers.",
      moments: [
        {
          title: "Drag the silk",
          body: "A 3D silk saree in the hero that moves when you drag it.",
          shots: [{ file: "01-tanna-hero", caption: "Drag the silk" }],
        },
        {
          title: "The switch",
          body: "Tanna ⇄ Banna flips the entire site's look, type and voice.",
          shots: [{ file: "02-banna-hero", caption: "The switch" }],
        },
        {
          title: "Six yards, explained",
          body: "A scroll-driven ruler unrolls the saree and explains each part, down to the pallu.",
          shots: [{ file: "04-saree-ruler", caption: "Six yards, explained" }],
        },
        {
          title: "The sticker shop",
          body: "Banna's shop, where you can slap stickers onto the page.",
          shots: [{ file: "06-banna-shop", caption: "The sticker shop" }],
        },
      ],
      ownerTools: [
        {
          title: "For Owners",
          body: "Websites, WhatsApp AI and dashboards for textile, bridal and fusion brands.",
          phase: null,
          file: "07-for-owners",
        },
      ],
      gallery: [
        { file: "03-two-threads", caption: "Two threads" },
        { file: "05-tanna-collections", caption: "Tanna collections" },
        { file: "08-banna-404", caption: "Banna 404" },
      ],
      stack,
      mobileReady: true,
      liveUrl: null,
      video: "/lab/tanna-banna/hero.mp4",
      poster: "/lab/tanna-banna/poster.jpg",
      accent: "#C9A227",
      // Tanna (near-black, zari gold, silk red), then Banna (acid lime, denim navy, hot pink).
      palettes: [
        { bg: "#1A1310", text: "#C9A227", accent: "#B3241F" },
        { bg: "#D6FF3A", text: "#22305E", accent: "#FF3EA5" },
      ],
    },
  ] satisfies LabDemo[] as LabDemo[],
};

export function getDemo(slug: string): LabDemo | undefined {
  return lab.demos.find((d) => d.slug === slug);
}

/** Wraps around: KOVA → TVACHA → TannaBanna → KOVA. */
export function getNextDemo(slug: string): LabDemo {
  const i = lab.demos.findIndex((d) => d.slug === slug);
  return lab.demos[(i + 1) % lab.demos.length];
}
