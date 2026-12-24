// Freelance only. Do not mention jobs or internships here. The fit finder's copy is in fit.ts.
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

  /** The call request (#call). Limits live in lib/contact-schema.ts. */
  call: {
    heading: "Request a call",
    line: "Just the basics. We'll go through the details on the call.",
    fields: {
      businessName: {
        label: "Business name",
        required: "Please enter your business name.",
        tooShort: "Please enter at least 2 characters.",
        tooLong: "Please keep this under 80 characters.",
      },
      phone: {
        label: "Contact number",
        /** Shown before the number; typing your own code starting with "+" replaces it. */
        prefix: "+91",
        required: "Please enter your contact number.",
        invalid: "Please enter a valid number with at least 8 digits.",
      },
      whatsapp: { label: "This number is on WhatsApp" },
      wants: { label: "What do you want built?", required: "Please choose at least one." },
      /** Shown under the chips while "Something else" is chosen. Optional. */
      otherWant: { label: "Tell me in a few words", tooLong: "Please keep this under 120 characters." },
    },
    /** Shown on the hidden honeypot field to anything that reads it. */
    honeypot: "Leave this empty",
    submit: "Request a call",
    sending: "Sending…",
    privacy: "Only used to contact you about this. No spam, no newsletters.",
    /** Above the button when the fit finder was answered: "Sending with your answers: Café & restaurant · …". */
    summary: { lead: "Sending with your answers:", change: "Change" },
    /** Replaces the form once Kassly has the request. */
    success: { heading: "Thanks, {name}. I'll call you within a day.", stamp: "Received" },
    /** Inline, above the button. The fallbacks follow the first two. */
    error: "Something went wrong sending that. Your details are still here: try again, or reach me directly.",
    rateLimited: "Too many requests from this connection. Please try again later, or message me on WhatsApp.",
    verificationFailed: "Verification failed. Please try again.",
    invalid: "Please check the highlighted fields.",
    fallback: { whatsapp: "WhatsApp", email: "Email" },
  },

  details: "Contact details",
  clock: "Pune, IN",
} as const;
