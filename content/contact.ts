// Freelance only. Do not mention jobs or internships here.
export const contact = {
  /** `*word*` = accent word; the line break only applies on small screens. */
  heading: "Start a\n*brief*.",
  subline: "I'm available for freelance projects: websites, web apps and e-commerce stores.",

  form: {
    fields: {
      name: { label: "Name", required: "Please enter your name." },
      email: {
        label: "Email",
        required: "Please enter your email.",
        invalid: "Please enter a valid email address.",
      },
      projectType: {
        label: "Project type",
        options: ["Website", "Web App", "E-commerce", "Something else"],
        required: "Please choose a project type.",
      },
      timeline: { label: "Timeline", optional: "Optional", invalid: "Please choose one of the timelines, or leave it empty.", options: ["ASAP", "1–2 months", "Flexible"] },
      message: { label: "Message", required: "Please add a short message." },
    },
    submit: "Send brief",
    sending: "Sending…",
    success: "Thanks, your message is on its way.",
    /** Added after the success line. */
    received: "Brief received. Your job number is {job}.",
    sheet: { title: "Work order", job: "Job No.", date: "Date", received: "Received" },
    error: "Something went wrong sending that. Please email me instead.",
  },

  details: "Contact details",
  clock: "Pune, IN",

  resume: {
    label: "Résumé (PDF)",
    /** The PDF has two pages. */
    note: "Drawing set · 2 sheets",
    href: "/resume/Shree-Kolape-Resume.pdf",
  },
} as const;
