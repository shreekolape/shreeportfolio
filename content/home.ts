import { projects } from "./projects";
import { site } from "./site";
import { getDemo, lab } from "./lab";
import type { Media, WhatIDoRow } from "./types";

// Invented concept screen (1600×900, no real brands), labelled "Concept" in the image itself.
function concept(file: string, alt: string): Media {
  return { type: "image", src: `/concepts/${file}.webp`, alt, label: alt };
}

/** A Lab concept's real hero screenshot, as proof on a Dial card. */
function demoShot(slug: string, file: string): Media {
  const demo = getDemo(slug);
  if (!demo) throw new Error(`demoShot: no concept with slug "${slug}"`);
  const alt = `${demo.name}, concept site: hero`;
  return { type: "image", src: `/lab/${slug}/gallery/${file}.webp`, alt, label: alt };
}

function projectCover(slug: string) {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`projectCover: no project with slug "${slug}"`);
  return project.cover;
}

export const home = {
  hero: {
    name: site.name,
    pitch: site.pitch,
    /**
     * The hero's <h1>, visually hidden: what the giant k.shree wordmark (decorative) stands for,
     * for search and screen readers. The tagline under the wordmark is site.brand.tagline.
     */
    heading: "k.shree, design & systems by Shree Kolape, Pune",
    /**
     * The meta row over the wordmark, spread edge to edge on desktop: descriptor ·
     * place · year · the availability pill (site.availability). Phones show `short`
     * over the pill instead, without the year.
     */
    meta: {
      descriptor: site.brand.descriptor,
      place: site.header.location,
      year: "©2026",
      short: "Design & Systems · Pune, IN",
    },
    /**
     * The role line under the name: "I'm your" + a word that scrambles to the
     * next every couple of seconds, in this order, looping. Reduced motion
     * shows `still`. Screen readers hear `spoken` once instead.
     */
    role: {
      lead: "I'm your",
      words: ["designer.", "developer.", "store builder.", "systems guy.", "launch partner.", "on-call fixer."],
      still: "developer.",
      spoken: "I'm your designer, developer, store builder, systems guy, launch partner and on-call fixer.",
    },
    /** Under the role line: who it's for, then what I do for them. */
    intro: {
      lead: "Running a café, a clinic, a store or a growing brand?",
      line: "I design and build the website and the systems behind it, around how your customers reach you.",
    },
    primary: { label: "See how I can help", href: "/contact#fit" },
    /** A text link, not a button; `arrow` nudges down on hover. */
    secondary: { label: "See the work", arrow: "↓", href: "#work" },
    /** The Slab: an ink device beside the role line, under the wordmark. */
    slab: {
      /** Caption under the slab: "NOW SHOWING · KOVA · CONCEPT", with "SHEET 01" at the right. */
      nowShowing: "Now showing",
      concept: "Concept",
      sheet: "Sheet 01",
      /** The idle cycle on the slab's screen, in order: the Lab concepts, then the client projects. */
      cycle: [
        ...(["kova", "tvacha", "tanna-banna"] as const).map((slug) => {
          const d = getDemo(slug);
          if (!d) throw new Error(`slab cycle: no concept "${slug}"`);
          const file = slug === "tanna-banna" ? "01-tanna-hero" : "01-hero";
          return { title: d.name.split(" ")[0], src: `/lab/${slug}/gallery/${file}.webp`, alt: `${d.name}, concept site`, host: lab.concept, concept: true };
        }),
        ...["vivin", "mittinav", "christ-tcea", "swamini-foods"].map((slug) => {
          const p = projects.find((x) => x.slug === slug);
          if (!p?.cover.src) throw new Error(`slab cycle: no cover for "${slug}"`);
          return { title: p.title, src: p.cover.src, alt: p.cover.alt, host: p.liveUrl ? new URL(p.liveUrl).hostname.replace(/^www\./, "") : "", concept: false };
        }),
      ],
    },
  },

  /** The proof strip under the hero: numbers in ink, words muted. */
  proof: [
    { value: String(projects.filter((p) => p.featured).length), label: "client sites" },
    { value: String(lab.demos.length), label: "concept demos" },
    { value: "2,000+", label: "products on VIVIN" },
  ],

  /** "How We Work Together": right after the proof strip, before Selected Work. */
  together: {
    index: "01",
    label: "Approach",
    /** `*word*` = the serif italic word. */
    heading: "How We Work *Together*",
    items: [
      {
        title: "One point of contact.",
        line: "From the first conversation to launch, you deal with the person building it.",
      },
      {
        title: "Built around how your customers reach you.",
        line: "Calls, WhatsApp, forms or orders, set up to fit your business.",
      },
      { title: "Easy to run yourself.", line: "Update your content without calling a developer." },
      { title: "Looked after after launch.", line: "Updates and fixes when you need them." },
    ],
    link: { label: "See how this fits your business →", href: "/contact#fit" },
  },

  /**
   * Annotated statement, directly after the hero: one block where each mono
   * label sits on the cap line of the words after it. `*word*` = accent word.
   */
  statement: [
    { label: "Role", value: "Web developer" },
    { label: "Builds", value: "Websites & the *systems* behind them" },
    { label: "For", value: "*real* businesses" },
    { label: "Based in", value: "Pune, India" },
  ],

  /** Not shown at the moment; kept for reuse. */
  intro: {
    annotation: "Sheet 01 / About",
    text: "I'm Shree. I help businesses get a website that does its job: easy for customers to use, simple for the team to manage, and reliable long after launch. I start with how your business works, build around it, and stay around to keep improving it.",
    link: { label: "More about me →", href: "/about" },
  },

  selectedWork: {
    /** The giant title across the section (its <h2>); the label row under it lists the featured projects. */
    title: "Work",
    label: "Work",
    countWord: "projects",
    heading: "Client projects I've *worked* on",
    /** Under the heading. */
    intro: "Real businesses, live sites, and the systems behind them.",
    link: { label: "See all work →", href: "/work" },
    /** On each sheet: "Sheet 02.1", and its link chip. */
    sheetWord: "Sheet",
    viewCase: "View case",
  },

  whatIDo: {
    /** The giant title across the section (its <h2>); the label row lists the first four services, then "+N more". */
    title: "Services",
    /** `{n}`: how many more services there are. */
    more: "+{n} more",
    label: "Services",
    countWord: "types",
    /** `*word*` = accent word. */
    heading: "Things I can build for *you*",
    /** Under the heading. */
    intro: "Pick one, or a few. You work directly with me from first call to launch.",
    comingSoon: "Coming soon",
    /** What backs a row: a Lab concept or client work. */
    tags: { concept: "Concept", client: "Client" },
    rows: [
      {
        title: "Cafés & Restaurants",
        accent: "Restaurants",
        tag: "concept",
        source: "KOVA (concept)",
        body: "Menus that make people hungry, and orders that land straight in WhatsApp.",
        deliverables: "Menus · Table bookings · WhatsApp orders",
        proof: { label: "See KOVA concept →", href: "/lab/kova" },
        mockup: demoShot("kova", "01-hero"),
      },
      {
        title: "Magazines & Blogs",
        accent: "Blogs",
        source: "concept mockup",
        body: "Bold editorial layouts you can publish to yourself, without waiting on me.",
        deliverables: "Editorial layouts · Categories · CMS",
        mockup: concept("magazine", "Concept magazine homepage with a cover story and categories"),
      },
      {
        title: "Online Stores & D2C Brands",
        accent: "D2C Brands",
        tag: "concept",
        source: "TannaBanna (concept)",
        body: "A store built around how your customers actually shop, from product page to shipping.",
        deliverables: "Product pages · Cart · Payments · Shipping",
        proof: { label: "See TannaBanna concept →", href: "/lab/tanna-banna" },
        mockup: demoShot("tanna-banna", "01-tanna-hero"),
      },
      {
        title: "Startup & Product Launches",
        accent: "Product Launches",
        source: "concept mockup",
        body: "Your idea explained in one scroll, with a place for people to sign up.",
        deliverables: "Landing page · Sign-ups",
        mockup: concept("startup", "Concept startup landing page with a waitlist sign-up"),
      },
      {
        title: "Clinics & Local Businesses",
        accent: "Local Businesses",
        tag: "concept",
        source: "TVACHA (concept)",
        body: "Customers find your services, timings and location fast, then ask to book.",
        deliverables: "Services · Timings · Location · Booking enquiries",
        proof: { label: "See TVACHA concept →", href: "/lab/tvacha" },
        mockup: demoShot("tvacha", "01-hero"),
      },
      {
        title: "Business Dashboards",
        accent: "Dashboards",
        tag: "client",
        source: "VIVIN",
        body: "Run products, orders, imports and reports from one admin panel built for you.",
        deliverables: "Products · Orders · Imports · Reports",
        proof: { label: "See VIVIN →", href: "/work/vivin" },
        mockup: projectCover("vivin"),
      },
      {
        title: "B2B & Wholesale Catalogues",
        accent: "Wholesale",
        tag: "client",
        source: "VIVIN",
        body: "Big catalogues your buyers can browse, with bulk pricing and PDF downloads.",
        deliverables: "Categories · Bulk pricing · Quantity rules · PDF catalogues",
        proof: { label: "See VIVIN →", href: "/work/vivin" },
        mockup: projectCover("vivin"),
      },
      {
        title: "NGOs & Impact Projects",
        accent: "Impact",
        tag: "client",
        source: "MittiNav",
        body: "Show your mission and your work on the ground, and make getting involved easy.",
        deliverables: "Mission · Work on the ground · Ways to get involved",
        proof: { label: "See MittiNav →", href: "/work/mittinav" },
        mockup: projectCover("mittinav"),
      },
      {
        title: "Real Estate & Property Listings",
        accent: "Property Listings",
        source: "concept mockup",
        body: "Buyers filter your listings, browse the photos and enquire about any property.",
        deliverables: "Listing filters · Photo galleries · Enquiry forms",
        mockup: concept("realestate", "Concept property listings page with filters"),
      },
      {
        title: "AI Agents for Business",
        accent: "Business",
        source: "coming soon",
        body: "Assistants that answer customers from your own content and handle the routine tasks.",
        deliverables: "Answers from your content · Lead qualifying · Routine tasks",
        mockup: concept("assistant", "Concept AI assistant chatting with a customer on a business website"),
        comingSoon: true,
      },
    ] satisfies WhatIDoRow[],
  },
} as const;
