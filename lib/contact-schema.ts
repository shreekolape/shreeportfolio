import { z } from "zod";
import { contact } from "@/content/contact";
import { BUSINESS_TYPES, STAGES, WANTS, fit } from "@/content/fit";

// One schema for the call request, shared by the form (client) and app/api/contact
// (server), so both validate identically. Messages come from content/contact.ts.

const f = contact.call.fields;

export const LIMITS = {
  businessName: { min: 2, max: 80 },
  /** As typed; the number sent (with "+91 " in front) may be four characters longer. */
  phone: 24,
  /** The few words with "Something else". */
  otherWant: 120,
} as const;

/** A submission faster than this, counted from the form's first render, is a bot's. */
export const MIN_FILL_MS = 3000;

/** Digits with the usual separators (spaces, dots, dashes, brackets), and "+" only in front. */
const PHONE_RE = /^\+?[\d\s().-]+$/;
const digits = (v: string) => v.replace(/\D/g, "").length;

/**
 * The number as sent: what was typed, after the default "+91" unless it was
 * typed with its own "+" country code. Empty stays empty.
 */
export function fullPhone(typed: string): string {
  const v = typed.trim();
  if (!v) return "";
  return v.startsWith("+") ? v : `${f.phone.prefix} ${v}`;
}

/** Allowed characters only, and at least 8 digits after the country code. */
function isPhone(v: string): boolean {
  return PHONE_RE.test(v) && digits(v.replace(/^\+\d{1,3}/, "")) >= 8;
}

/** The fit finder's answers, or null when it was skipped. */
const fitSchema = z
  .object({
    type: z.enum(BUSINESS_TYPES),
    problem: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    stage: z.enum(STAGES),
  })
  .nullable();

/** The call request itself: what is forwarded to Kassly (plus what the server adds). */
export const callSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(1, f.businessName.required)
    .min(LIMITS.businessName.min, f.businessName.tooShort)
    .max(LIMITS.businessName.max, f.businessName.tooLong),
  /** Typed or already full: either way it leaves as the full number. */
  phone: z
    .string()
    .transform(fullPhone)
    .pipe(
      z
        .string()
        .min(1, f.phone.required)
        .max(LIMITS.phone + 4, f.phone.invalid)
        .refine(isPhone, f.phone.invalid),
    ),
  whatsapp: z.boolean(),
  /** In the chips' order, each once. */
  wants: z
    .array(z.enum(WANTS))
    .min(1, f.wants.required)
    .max(WANTS.length)
    .transform((chosen) => WANTS.filter((w) => chosen.includes(w))),
  /** Optional; sent only with "Something else" (see otherWantOf). */
  otherWant: z.string().trim().max(LIMITS.otherWant, f.otherWant.tooLong).optional().default(""),
  fit: fitSchema,
});

export type CallInput = z.input<typeof callSchema>;
export type CallData = z.output<typeof callSchema>;
/** The fields a visitor fills in (and that can carry an error). */
export type CallField = "businessName" | "phone" | "wants" | "otherWant";
export type FieldErrors = Partial<Record<CallField, string>>;

/** Field order on the page: the first invalid one gets focus. */
export const FIELD_ORDER: readonly CallField[] = ["businessName", "phone", "wants", "otherWant"];

/** What the browser posts: the request, plus the anti-spam signals. */
export const callRequestSchema = callSchema.extend({
  /** Honeypot: hidden from people, so anything in it came from a bot. */
  company_url: z.string().max(2000).optional().default(""),
  /** Milliseconds between the form's first render and the submit. */
  elapsedMs: z.number().int().nonnegative().optional().default(0),
  turnstileToken: z.string().max(4096).optional().default(""),
});

/** The first message for each invalid field, in a plain object. */
export function fieldErrorsOf(error: z.ZodError): FieldErrors {
  const all = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  const out: FieldErrors = {};
  for (const key of FIELD_ORDER) {
    const first = all[key]?.[0];
    if (first) out[key] = first;
  }
  return out;
}

/** Validate the request as typed; errors keyed by field. */
export function validateCall(values: CallInput): FieldErrors {
  const result = callSchema.safeParse(values);
  return result.success ? {} : fieldErrorsOf(result.error);
}

/**
 * The plain-text summary sent as `message`, e.g. "Café & restaurant.
 * Problem: Orders and bookings come by phone. Stage: No website yet. Wants: Website,
 * Ordering or booking requests. WhatsApp: yes." With "Something else", its few words
 * follow it: "Something else (a loyalty card)".
 */
/** The few words with "Something else", or "" when it isn't chosen. */
export function otherWantOf(data: Pick<CallData, "wants" | "otherWant">): string {
  return data.wants.includes("other") ? data.otherWant : "";
}

export function composeMessage(data: CallData): string {
  const parts: string[] = [];
  if (data.fit) {
    const type = fit.types[data.fit.type];
    parts.push(`${type.label}.`, `Problem: ${type.problems[data.fit.problem - 1]}.`, `Stage: ${fit.stages[data.fit.stage]}.`);
  }
  const other = otherWantOf(data);
  const wants = data.wants.map((w) => (w === "other" && other ? `${fit.wants[w]} (${other})` : fit.wants[w]));
  parts.push(`Wants: ${wants.join(", ")}.`, `WhatsApp: ${data.whatsapp ? "yes" : "no"}.`);
  return parts.join(" ");
}
