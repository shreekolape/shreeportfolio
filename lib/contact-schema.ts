import { z } from "zod";
import { contact } from "@/content/contact";

// One schema for the brief, shared by the form (client) and app/api/contact (server),
// so both validate identically. Messages come from content/contact.ts.

const f = contact.form.fields;

export const PROJECT_TYPES = ["website", "ecommerce", "web_app", "redesign", "other"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const LIMITS = {
  name: { min: 2, max: 80 },
  email: 254,
  phone: 20,
  business: 120,
  website: 200,
  brief: { min: 20, max: 3000 },
} as const;

/** A submission faster than this, counted from the form's first render, is a bot's. */
export const MIN_FILL_MS = 3000;

/** Digits with the usual separators (+, spaces, dots, dashes, brackets); at least 6 digits. */
const PHONE_RE = /^\+?[\d\s().-]+$/;
const digits = (v: string) => v.replace(/\D/g, "").length;

/** "yourbrand.com" → "https://yourbrand.com"; empty stays empty. */
export function normaliseWebsite(value: string): string {
  const v = value.trim();
  if (!v) return "";
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function isWebAddress(value: string): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/** The brief itself: what is forwarded to Kassly (plus the hashed IP). */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, f.name.required)
    .min(LIMITS.name.min, f.name.tooShort)
    .max(LIMITS.name.max, f.name.tooLong),
  email: z
    .string()
    .trim()
    .min(1, f.email.required)
    .max(LIMITS.email, f.email.invalid)
    .pipe(z.email(f.email.invalid)),
  phone: z
    .string()
    .trim()
    .min(1, f.phone.required)
    .max(LIMITS.phone, f.phone.invalid)
    .refine((v) => PHONE_RE.test(v) && digits(v) >= 6, f.phone.invalid),
  business: z.string().trim().max(LIMITS.business, f.business.tooLong).default(""),
  website: z
    .string()
    .trim()
    .max(LIMITS.website, f.website.invalid)
    .transform(normaliseWebsite)
    .refine(isWebAddress, f.website.invalid)
    .default(""),
  projectType: z.enum(PROJECT_TYPES, f.projectType.required),
  brief: z
    .string()
    .trim()
    .min(1, f.brief.required)
    .min(LIMITS.brief.min, f.brief.tooShort)
    .max(LIMITS.brief.max, f.brief.tooLong),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
export type ContactField = keyof ContactInput;
export type FieldErrors = Partial<Record<ContactField, string>>;

/** Field order on the page: the first invalid one gets focus. */
export const FIELD_ORDER: readonly ContactField[] = ["name", "email", "phone", "business", "website", "projectType", "brief"];

/** What the browser posts: the brief, plus the anti-spam signals. */
export const contactRequestSchema = contactSchema.extend({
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

/** Validate the whole brief (as typed, so the choice may still be empty); errors keyed by field. */
export function validateBrief(values: Record<ContactField, string>): FieldErrors {
  const result = contactSchema.safeParse(values);
  return result.success ? {} : fieldErrorsOf(result.error);
}
