import { education, experience, freelance } from "./experience";

/**
 * "May 2025 to Aug 2026" → "May 2025 – Aug 2026": an en dash, spaced because
 * the ends are themselves two words ("Jun 2026 – Present" likewise).
 */
const range = (period: string) => period.replace(" to ", " – ");
const [thavare, beingRelevant] = experience;

// Work first; the only personal notes are the four "Off the clock" lines below.
export const about = {
  heading: "About",

  /** One plain sentence under the title. */
  line: "Shree Kolape, Computer Engineering at SPPU, building live client websites from Pune.",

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
      { date: `${freelance.since} – Present`, title: freelance.title, detail: freelance.detail, points: freelance.points },
    ],
    learning: { label: "Currently learning", text: "AI engineering & system design" },
  },

  legend: {
    title: "Legend",
    /** What each symbol means, in the order of the skill tiers. */
    keys: ["Live", "", "Still being built"],
  },

  signOff: { label: "Drawn & approved by" },
  /** When `svg` holds a path's `d` (and `viewBox` its box), that signature is drawn instead of the typeset name. */
  signature: { svg: null as string | null, viewBox: "0 0 400 120" },

  intro: {
    paragraphs: [
      "I'm Shree. I study Computer Engineering at SPPU, and the rest of the time (plus a fair bit of the night) I build websites for real businesses.",
      "So I start with the business, not the tech. Who are your customers, what should they be able to do, and what's slowing your team down today? Then I build the simplest thing that solves it well, keep you in the loop as it takes shape, and make sure it's easy to run once it's live.",
      "Right now I'm finishing my degree, working on a live e-commerce store and taking on freelance projects. Alongside that, I'm learning to build with AI properly (LLMs, retrieval and AI agents) and studying system design, so the next things I build are smarter and still well engineered. And yes, a lot of it happens late at night.",
    ],
    /** Set between the second and third paragraphs, under its own small label. */
    love: { label: "What I love", text: "Crafting sites. The slow part where spacing, motion and words finally click." },
  },

  /** Four short lines, each under a title: a hairline list. */
  offClock: [
    { title: "Music", line: "Silence and code don't mix for me." },
    { title: "Football", line: "The best debugging tool I know." },
    { title: "Building", line: "Websites mostly, but I'll happily tinker with anything." },
    { title: "Late nights", line: "Debugged at unreasonable hours." },
  ],

  /** The last line of the page, before the footer. */
  closing: { line: "Got an idea and a deadline? I'm *listening*.", cta: { label: "See how I can help", href: "/contact#fit" } },

  sections: {
    intro: "Profile",
    journey: "*Experience*",
    skills: "*Skills*",
    howIWork: "How I *work*",
    offClock: "Off the *clock*",
  },
  /** The mono labels beside those headings ("01 / Journey"). */
  labels: { journey: "Journey", howIWork: "How I work", skills: "Legend", offClock: "Off the clock" },

  /** The steps on the How I work rail, each labelled "Step 01 / 04". */
  stepLabel: "Step",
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
