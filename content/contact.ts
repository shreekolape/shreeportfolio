// Freelance only. Do not mention jobs or internships here.
export const contact = {
  /** The page's giant title. */
  heading: "Contact",
  /** The page's description in search results and link previews. */
  description: "Tell me a little about your business and I'll show you how I can help. Then request a call.",

  /** Under the title: the H1 (`*word*` = the serif italic word), one line, and a skip link. */
  intro: {
    heading: "Let's see how this *fits* your business.",
    line: "Answer three quick questions to see what I'd build for you, or skip straight to a call.",
    skip: { label: "Skip to the call request", arrow: "↓", href: "#call" },
  },

  form: {
    /** In the order they appear. Limits live in lib/contact-schema.ts. */
    fields: {
      name: {
        label: "Name",
        required: "Please enter your name.",
        tooShort: "Please enter at least 2 characters.",
        tooLong: "Please keep your name under 80 characters.",
      },
      email: {
        label: "Email",
        required: "Please enter your email.",
        invalid: "Please enter a valid email address.",
      },
      phone: {
        label: "Phone",
        required: "Please enter your phone number.",
        invalid: "Please enter a valid phone number.",
      },
      business: {
        label: "Business / brand",
        optional: "Optional",
        tooLong: "Please keep this under 120 characters.",
      },
      website: {
        label: "Website",
        optional: "Optional",
        placeholder: "yourbrand.com",
        invalid: "Please enter a valid web address, or leave it empty.",
      },
      projectType: {
        label: "What do you need?",
        options: [
          { value: "website", label: "Website" },
          { value: "ecommerce", label: "E-commerce" },
          { value: "web_app", label: "Web app" },
          { value: "redesign", label: "Redesign" },
          { value: "other", label: "Other" },
        ],
        required: "Please choose one.",
      },
      brief: {
        label: "Your brief",
        placeholder: "What are you building, and who is it for? Add any links or deadlines.",
        required: "Please tell me a little about the project.",
        tooShort: "A few more words, please (at least 20 characters).",
        tooLong: "Please keep the brief under 3000 characters.",
        /** The quiet counter under the field: "{count} / {max}". */
        counter: "{count} / {max}",
      },
    },
    /** Shown on the hidden honeypot field to anything that reads it. */
    honeypot: "Leave this empty",
    submit: "Send brief",
    sending: "Sending…",

    /** Replaces the form once Kassly has the brief. `*word*` = accent word. */
    success: {
      heading: "Brief *received*.",
      line: "Thanks — I'll get back to you as early as possible. A copy of your brief is on its way to your inbox.",
    },
    /** Inline, above the button. The fallbacks follow every message. */
    error: "Something went wrong sending that. Your brief is still here: try again, or reach me directly.",
    rateLimited: "That's a lot of messages in a short while. Please try again later, or message me on WhatsApp.",
    verificationFailed: "Verification failed — please try again.",
    invalid: "Please check the highlighted fields.",
    fallback: { whatsapp: "WhatsApp", email: "Email" },

    sheet: { title: "Work order", job: "Job No.", date: "Date", received: "Received" },
  },

  details: "Contact details",
  clock: "Pune, IN",
} as const;
