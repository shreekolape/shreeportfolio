/**
 * Testimonials ("Kind words") and the "In good company." client strip, on the
 * home page between Services and the footer.
 *
 * HOW TO SWITCH THEM ON
 * 1. Add real quotes to `testimonials` below (only words a client actually
 *    wrote or approved; never sample text). `project` is a case-study slug
 *    from projects.ts, e.g. "vivin": the name then links to that case study.
 * 2. Set `showTestimonials = true`.
 * Until both are done, nothing renders: no section, no wrapper, nothing in the
 * page, the sitemap or the structured data.
 *
 * `clients` feeds the label row under the title and the strip. Add a `logo`
 * (a file in /public, e.g. "/clients/vivin.svg") to show a logo instead of
 * the name; `url` is where the name links (its case study).
 */

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  /** Case-study slug, e.g. "vivin". */
  project?: string;
  avatar?: string;
};

export type Client = { name: string; logo?: string; url?: string };

export const showTestimonials: boolean = false;

export const testimonials: Testimonial[] = [];

/** The client names from projects.ts, text only for now. */
export const clients: Client[] = [
  { name: "VIVIN", url: "/work/vivin" },
  { name: "MittiNav", url: "/work/mittinav" },
  { name: "Christ TCEA", url: "/work/christ-tcea" },
  { name: "Swamini Foods", url: "/work/swamini-foods" },
  { name: "Being Relevant", url: "/work/being-relevant" },
];

export const testimonialsCopy = {
  /** The giant title. */
  title: "Kind words",
  strip: "In good company.",
  prev: "Previous quote",
  next: "Next quote",
  /** "01 / 04" */
  counter: "{n} / {total}",
  viewCase: "View case",
} as const;
