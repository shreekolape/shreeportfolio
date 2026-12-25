// Site-wide copy: header, footer, status line, contact links, preloader.
// Page copy lives in home.ts / about.ts / contact.ts; data in projects.ts,
// experience.ts and skills.ts.

export type NavItem = { label: string; href: string };
/** `hidden`: kept here but left out everywhere links are shown (and out of JSON-LD). */
export type SocialLink = { label: string; href: string; hidden?: boolean };
/** "open", or "booked" until a month: drives the footer's status pill. */
export type Availability = { status: "open" | "booked"; bookedUntil?: string };

export const site = {
  name: "Shree Kolape",
  shortName: "Shree",
  /**
   * The brand the site goes by: the wordmark "k.shree" (its full stop drawn in
   * saffron), the descriptor and the tagline. The person behind it stays
   * site.name: authorship, the footer's SHREE KOLAPE, the signature.
   */
  brand: {
    name: "k.shree",
    descriptor: "Design & Systems",
    /** Its final full stop is set in the accent. */
    tagline: "Ideas Engineered Better.",
    /** The default <title> and the home page's title. */
    title: "k.shree — Design & Systems",
    description:
      "k.shree — Design & Systems by Shree Kolape, Pune. Websites and the systems behind them for cafés, clinics, stores, wholesalers, publications and causes.",
  },
  pitch:
    "Web developer building websites and web apps for real businesses, and keeping them running after launch.",

  /**
   * Availability, in one place. "open": the footer pill reads "Open for new
   * projects" (saffron dot). "booked": it reads "Booked until {bookedUntil}"
   * (muted dot), e.g. { status: "booked", bookedUntil: "Jan 2027" }.
   */
  availability: { status: "open" } as Availability,

  /** The name in the header links home; the nav is the numbered sequence after it. */
  home: { label: "Home", href: "/" } satisfies NavItem,
  nav: [
    { label: "Work", href: "/work" },
    { label: "Lab", href: "/lab" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ] satisfies NavItem[],

  header: {
    /** The header's button (bar, capsule and mobile menu). */
    cta: { label: "Let's talk", href: "/contact" },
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
    /** A standalone line well above the heading (not a kicker glued to it). */
    aside: "Still scrolling? Good sign.",
    heading: "Let's build it *sharp*.",
    cta: { label: "See how I can help", href: "/contact#fit" },
    /** Beside the button. */
    reply: "I usually reply within a day.",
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
    },
    /** Base row: "PUNE 14:20 IST · Open for new projects · Replies within a day" (time live, in Pune). */
    base: {
      place: "Pune",
      zone: "IST",
      open: "Open for new projects",
      booked: "Booked until {date}",
      replies: "Replies within a day",
    },
    backToTop: "Back to top ↑",
  },

  /** The blade thread down the left edge (desktop): its ticks on the home page. */
  thread: {
    label: "Sections",
    goTo: "Go to {name}",
    names: { hero: "Top", work: "Work", lab: "Lab", services: "Services", words: "Kind words", footer: "Contact" },
  },

  /** First visit per session, desktop only. */
  preloader: {
    label: "k.shree · Design & Systems",
  },


  contact: {
    email: "workwidshree@gmail.com",
    /** Fallback on the contact form when a call request can't be sent. */
    whatsapp: "https://wa.me/918805102004",
    socials: [
      { label: "GitHub", href: "https://github.com/shreekolape" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/pranavkolape/" },
      // Hidden for now: delete `hidden: true` to show it again everywhere.
      { label: "Instagram", href: "https://www.instagram.com/bykshree", hidden: true },
    ] satisfies SocialLink[],
  },
} as const;

/** The socials to show: every entry not marked `hidden`. Use this, not site.contact.socials. */
export const visibleSocials: readonly SocialLink[] = (site.contact.socials as readonly SocialLink[]).filter((s) => !s.hidden);
