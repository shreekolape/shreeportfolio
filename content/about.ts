import { education, experience } from "./experience";

/** "Feb to Mar 2026" → "Feb–Mar 2026": an en dash, as dates are set everywhere on the site. */
const range = (period: string) => period.replace(" to ", "–");
const [thavare, beingRelevant] = experience;

// Work-focused only. No personal-life content.
export const about = {
  heading: "About",

  /** Annotated statement under the title. */
  statement: [
    { label: "Name", value: "Shree Kolape" },
    { label: "Studying", value: "Computer Engineering, SPPU" },
    { label: "Working on", value: "Live client websites" },
    { label: "Based in", value: "Pune, India" },
  ],

  /**
   * Site photo. Set `src` (e.g. "/about/shree.webp", portrait 4:5) and `alt`
   * to replace the line-drawn placeholder; frame, tape and note stay.
   */
  photo: {
    src: null as string | null,
    alt: "Shree Kolape",
    placeholderAlt: "Placeholder portrait: a line drawing of a person in glasses and a hoodie",
    comingSoon: "Photo coming soon",
  },

  /** Dated points on the journey line. Built from the education and experience data only. */
  journey: {
    entries: [
      {
        date: `Graduating ${education.year}`,
        title: education.degree,
        detail: education.university,
        points: [] as readonly string[],
      },
      { date: range(beingRelevant.period), title: beingRelevant.company, detail: beingRelevant.role, points: beingRelevant.points },
      { date: range(thavare.period), title: thavare.company, detail: thavare.role, points: thavare.points },
      { date: "Now", title: "Freelance", detail: "Websites, web apps & stores", points: [] as readonly string[] },
    ],
    learning: { label: "Currently learning", text: "AI engineering & system design" },
  },

  legend: {
    title: "Legend",
    /** What each symbol means, in the order of the skill tiers. */
    keys: ["Live", "", "Still being built"],
  },

  signOff: { label: "Drawn & approved by" },
  /** When `svg` holds a path's `d` (and `viewBox` its box), that signature is drawn instead of the name in Kalam. */
  signature: { svg: null as string | null, viewBox: "0 0 400 120" },

  intro: {
    paragraphs: [
      "I'm Shree, a web developer from Pune and a final-year Computer Engineering student. I started building websites for real businesses while still in college, and that shaped how I work. A website isn't just a design or a codebase. It's something a business depends on to sell, take orders and explain what it does.",
      "So I start with the business, not the tech. Who are your customers, what should they be able to do, and what's slowing your team down today? Then I build the simplest thing that solves it well, keep you in the loop as it takes shape, and make sure it's easy to run once it's live.",
      "What I enjoy most is the moment a messy process becomes simple: a spreadsheet turns into a dashboard, an enquiry turns into an order, a confusing page turns into one people actually use.",
      "Right now I'm finishing my degree, working on a live e-commerce store and taking on freelance projects. Alongside that, I'm learning to build with AI properly (LLMs, retrieval and AI agents) and studying system design, so the next things I build are smarter and still well engineered. And yes, a lot of it happens late at night.",
    ],
  },

  sections: {
    intro: "Profile",
    journey: "Experience",
    skills: "Skills",
    howIWork: "How I work",
  },
  /** Mono labels above those headings; the counts come from the data. */
  labels: { journey: ["Journey", "points"], howIWork: ["Method", "steps"], skills: ["Legend", "symbols"] },

  /** Numbered list, same visual style as Home's Selected Work rows. */
  howIWork: [
    {
      title: "Understand the business first",
      body: "What you sell, who it's for and what the site has to do, before any design or code.",
    },
    {
      title: "Choose what fits, not what's trendy",
      body: "The right approach depends on your goals, your budget and how much you want to manage yourself.",
    },
    {
      title: "Show progress early",
      body: "You see working pages along the way, so feedback lands before changes get expensive.",
    },
    {
      title: "Stick around after launch",
      body: "Fixes, improvements and new features, so the site keeps up with the business.",
    },
  ],
} as const;
