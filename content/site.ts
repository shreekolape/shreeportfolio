// Site-wide copy: header, footer, status line, contact links, preloader.
// Page copy lives in home.ts / about.ts / contact.ts; data in projects.ts,
// experience.ts and skills.ts.

export type NavItem = { label: string; href: string };
export type SocialLink = { label: string; href: string };

export const site = {
  name: "Shree Kolape",
  shortName: "Shree",
  pitch:
    "Web developer building websites and web apps for real businesses, and keeping them running after launch.",

  /** The name in the header links home; the nav is the numbered sequence after it. */
  home: { label: "Home", href: "/" } satisfies NavItem,
  nav: [
    { label: "Work", href: "/work" },
    { label: "Lab", href: "/lab" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ] satisfies NavItem[],

  header: {
    /** The header uses the monogram; the full name is huge in the hero. */
    monogram: "SK",
    menuLabel: "Menu",
    closeLabel: "Close",
    /** Live time: "PUNE 16:23 IST". */
    timePlace: "Pune",
    timeZone: "IST",
    /** About's location pill: followed by " · HH:MM" in live Pune time. */
    location: "Based in Pune, IN",
  },

  /** Custom cursor context labels. */
  cursor: {
    view: "View",
    open: "Open ↗",
    sayHi: "Say hi",
    liveDemo: "Live demo",
  },

  soundToggle: {
    label: "Sound",
    on: "On",
    off: "Off",
  },

  /**
   * Live status line, chosen by the current hour in Asia/Kolkata ([from, to)
   * in 24h local time). `{time}` is replaced with the current HH:MM. The
   * green dot is rendered separately by <StatusLine>, not part of the text.
   */
  status: [
    { from: 0, to: 5, text: "Available for freelance projects · it's {time} in Pune, peak bug-fixing hours." },
    {
      from: 5,
      to: 10,
      text: "Available for freelance projects · it's {time} in Pune. The bugs are asleep, and I might be too.",
    },
    { from: 10, to: 18, text: "Available for freelance projects · it's {time} in Pune, probably mid-deploy." },
    { from: 18, to: 24, text: "Available for freelance projects · it's {time} in Pune, the night shift is warming up." },
  ],

  footer: {
    /** `*word*` = accent word. */
    heading: "Let's build it *live*.",
    cta: { label: "Start a brief", href: "/contact" },
    /** Above and below the wordmark: "Designed & built by / SHREE KOLAPE". */
    madeBy: "Designed & built by",
    hours: "Debugged at unreasonable hours.",
    /** The footer never prints the address itself — just the word "Email" plus a copy button. */
    emailLinkLabel: "Email",
    copyEmailAriaLabel: "Copy email address",
    copiedLabel: "Copied",
    /** The ruled info table beside the call to action. */
    info: {
      email: "Email",
      availability: "Availability",
      availabilityValue: "Open for freelance",
      localTime: "Local time",
      localTimePlace: "Pune",
      elsewhere: "Elsewhere",
      resume: "Résumé",
      resumeValue: "Download PDF ↓",
    },
    /** Base row: "© 2026 · SHEET 01 · REV 2026-11-30 · LIVE". The sheet comes from lib/sheets.ts; rev is the build date. */
    base: { sheet: "Sheet", rev: "Rev", live: "Live" },
    backToTop: "Back to top ↑",
  },

  /** First visit per session, desktop only. */
  preloader: {
    line: "Loading pixels. Please don't refresh, they're shy.",
  },


  contact: {
    email: "workwidshree@gmail.com",
    socials: [
      { label: "GitHub", href: "https://github.com/shreekolape" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/pranavkolape/" },
    ] satisfies SocialLink[],
  },
} as const;
