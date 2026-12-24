// The contact page's fit finder: three questions, then a result tailored to the
// answers. Also the labels the call request uses for its "What do you want built?"
// chips and the summary of the answers. Copy only; the logic is in
// components/contact and lib/contact-schema.ts.

export const BUSINESS_TYPES = ["cafe", "clinic", "store", "wholesale", "cause", "magazine", "startup"] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const STAGES = ["none", "underperforming", "system"] as const;
export type Stage = (typeof STAGES)[number];

/** The call request's "What do you want built?" chips, in order. */
export const WANTS = [
  "website",
  "store",
  "mobile-app",
  "web-app",
  "ordering-booking",
  "admin-panel",
  "redesign",
  "maintenance",
  "other",
  "not-sure",
] as const;
export type Want = (typeof WANTS)[number];

/** Q2's answer: which of the type's three problems (and so which benefit) it is. */
export type Problem = 1 | 2 | 3;
export type Three = readonly [string, string, string];

export type Example = { label: string; href: string; external?: boolean };

export type TypeFit = {
  /** Q1's chip, and the first part of the answers summary. */
  label: string;
  /** The result card's heading. */
  heading: string;
  /** Q2's options: option n highlights benefit n. */
  problems: Three;
  benefits: Three;
  /** A line always shown under the benefits. */
  extra?: string;
  /** "What we'd build:" tags. */
  build: readonly string[];
  examples: readonly Example[];
  /** Shown instead of the examples when there are none. */
  noExample?: string;
  /** The call request's chips chosen by "Continue to a quick call request". */
  preselect: readonly Want[];
};

export const fit = {
  /** Names the section for assistive tech. */
  label: "Fit finder",

  q1: "What kind of business do you run?",
  q2: "What's getting in the way right now?",
  q3: "Where are you today?",

  stages: {
    none: "No website yet",
    underperforming: "Have a site that doesn't bring enquiries",
    system: "Site's fine, I need a system",
  } satisfies Record<Stage, string>,

  /** The result card's opening line, from Q3. */
  openings: {
    none: "We'll start with a site built around how your customers reach you.",
    underperforming: "We'll look at what's holding it back: speed, mobile and how people contact you.",
    system: "We'll keep what works and add what's missing.",
  } satisfies Record<Stage, string>,

  show: "Show how k.shree helps",
  mentioned: "What you mentioned",
  build: "What we'd build:",
  example: "See an example:",
  /** The arrow sits in the button's saffron square. */
  continue: { label: "Continue to a quick call request", arrow: "↓" },
  change: "Change your answers anytime above.",

  types: {
    cafe: {
      label: "Café & restaurant",
      heading: "For your café or restaurant",
      problems: ["No online menu", "Orders and bookings come by phone", "Hard to find online"],
      benefits: [
        "A menu that reads well on phones, and that you can update yourself.",
        "Order and table requests that come straight to your WhatsApp.",
        "Set up properly for search, so nearby customers can find you.",
      ],
      build: ["Online menu", "WhatsApp ordering", "Table requests", "Menu admin"],
      examples: [{ label: "KOVA Coffee Lab (concept)", href: "/lab/kova" }],
      preselect: ["website", "ordering-booking"],
    },
    clinic: {
      label: "Clinic & wellness",
      heading: "For your clinic or wellness practice",
      problems: ["Too many calls just to book", "Patients ask the same questions", "The site doesn't reflect the clinic"],
      benefits: [
        "Appointment requests through a simple form or WhatsApp.",
        "Clear treatment pages that answer common questions up front.",
        "A calm, professional site that matches the care you give.",
      ],
      build: ["Appointment requests", "Treatment pages", "Doctor profile", "WhatsApp button"],
      examples: [{ label: "TVACHA Skin & Hair (concept)", href: "/lab/tvacha" }],
      preselect: ["website", "ordering-booking"],
    },
    store: {
      label: "Online store / D2C brand",
      heading: "For your online store or D2C brand",
      problems: ["Selling only through DMs", "Orders and payments handled by hand", "Can't update products myself"],
      benefits: [
        "Your own store with a catalogue and cart.",
        "Online payments, with orders collected in one place.",
        "An admin panel to manage products and orders.",
      ],
      build: ["Storefront", "Online payments", "Order management", "Admin panel"],
      examples: [
        { label: "Swamini Foods", href: "/work/swamini-foods" },
        { label: "TannaBanna (concept)", href: "/lab/tanna-banna" },
      ],
      preselect: ["store", "admin-panel"],
    },
    wholesale: {
      label: "Wholesale / B2B",
      heading: "For your wholesale or B2B business",
      problems: ["Orders come by phone and WhatsApp", "Sending catalogues manually", "No single place for products and orders"],
      benefits: [
        "Retailers browse your range and place orders online.",
        "A catalogue they can always download as a PDF.",
        "One admin panel for products and orders.",
      ],
      build: ["Ordering platform", "PDF catalogue", "Admin panel"],
      examples: [{ label: "VIVIN", href: "/work/vivin" }],
      preselect: ["ordering-booking", "admin-panel"],
    },
    cause: {
      label: "NGO, institute or cause",
      heading: "For your NGO, institute or cause",
      problems: ["Our work is hard to explain online", "Registrations on paper or WhatsApp", "Updates scattered across social media"],
      benefits: [
        "Clear pages that explain your work and programmes.",
        "Enquiry and registration forms that collect everything in one place.",
        "A news section you can update yourself.",
      ],
      build: ["Programme pages", "Registration forms", "News section"],
      examples: [
        { label: "Christ TCEA (permaculture)", href: "/work/christ-tcea" },
        { label: "MittiNav", href: "/work/mittinav" },
      ],
      preselect: ["website"],
    },
    magazine: {
      label: "Magazine & publication",
      heading: "For your magazine or publication",
      problems: ["Content is hard to browse", "Readers leave because pages are slow", "No way to keep readers coming back"],
      benefits: [
        "Issues, articles and profiles organised so readers find what they want.",
        "Fast, clean reading pages that work well on phones.",
        "A newsletter signup, plus pages for features and advertising.",
      ],
      extra: "Your team can update any page without a developer.",
      build: ["Issue archive", "Article pages", "Newsletter signup", "Editor access"],
      examples: [{ label: "InsightLegacy Magazine", href: "https://www.insightlegacymagazine.com", external: true }],
      preselect: ["website", "admin-panel"],
    },
    startup: {
      label: "Startup / something else",
      heading: "For your startup or business",
      problems: ["Need to explain the product clearly", "Need early sign-ups or leads", "The site can't keep up as we grow"],
      benefits: [
        "A clear site that explains what you do in seconds.",
        "Sign-up or enquiry capture that lands in one place.",
        "A setup that grows as you add pages and features.",
      ],
      build: ["Launch site", "Lead capture", "Room to grow"],
      examples: [],
      noExample: "Happy to walk you through how this would work on a call.",
      preselect: ["website"],
    },
  } satisfies Record<BusinessType, TypeFit>,

  /** The call request's chips. */
  wants: {
    website: "Website",
    store: "Online store",
    "mobile-app": "Mobile app",
    "web-app": "Web app / dashboard",
    "ordering-booking": "Ordering or booking requests",
    "admin-panel": "Admin panel",
    redesign: "Redesign",
    maintenance: "Maintenance & support",
    other: "Something else",
    "not-sure": "Not sure yet",
  } satisfies Record<Want, string>,
} as const;

/** The finder's answers as sent with a call request; null when it was skipped. */
export type FitAnswers = { type: BusinessType; problem: Problem; stage: Stage };

/** "Café & restaurant · Orders and bookings come by phone · No website yet". */
export function fitSummary(a: FitAnswers): string {
  const t = fit.types[a.type];
  return [t.label, t.problems[a.problem - 1], fit.stages[a.stage]].join(" · ");
}
