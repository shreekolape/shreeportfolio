import type { Education, Experience } from "./types";

/**
 * Freelance: the last entry on the About journey, shown like the jobs below
 * (date range, title, detail, bullets on hover). Facts match projects.ts and
 * lab.ts: the four "Client project" entries (VIVIN, MittiNav, Swamini Foods,
 * Being Relevant), and the Lab's three concepts, none of them online yet.
 */
export const freelance = {
  title: "Freelance",
  detail: "Websites, web apps & stores",
  /** When freelancing started, "Mon YYYY"; the entry reads "{since} – Present". */
  since: "May 2024",
  points: [
    "4 client projects taken from first call to launch, with ongoing development on VIVIN",
    "VIVIN: B2B wholesale ordering platform with 2,000+ products, carton ordering, a PDF catalogue and an admin panel",
    "Clients across wholesale, agriculture, food and corporate gifting",
    "3 concept demos (café, skin clinic, fashion label) built as showcases",
    "Runs every project directly with the client: discovery, agreement, content, build, testing and handover",
  ],
};

// No college name anywhere: university only.
export const education: Education = {
  degree: "B.E. Computer Engineering",
  university: "Savitribai Phule Pune University",
  year: "2027",
};

export const experience: Experience[] = [
  {
    // Frame as contributions; never imply ownership of the whole platform.
    company: "Thavare",
    role: "Website Development & Maintenance",
    period: "Jun 2026 to Present",
    points: [
      "Website maintenance and development",
      "Shopify API integrations",
      "Contributing to payment-related work with Razorpay and shipping and fulfilment workflows with Shiprocket",
      "Add-ons, workflow improvements and functionality refinements",
    ],
  },
  {
    // The only place UI/UX and Figma appear on the site.
    company: "Being Relevant",
    role: "Web Development & UI/UX Intern",
    period: "May 2025 to Aug 2026",
    points: [
      "Created and refined UI/UX designs in Figma",
      "Built the Christ TCEA authentication page",
      "Worked on Wix Studio collection pages for a corporate gifting site",
      "Improved CTA placement and page presentation",
    ],
  },
];
