import { createHash } from "node:crypto";
import { callRequestSchema, composeMessage, FIELD_ORDER, fieldErrorsOf, MIN_FILL_MS, otherWantOf, type CallField } from "@/lib/contact-schema";
import { turnstileKeys } from "@/lib/turnstile";

/**
 * The call request's endpoint. Every request goes to Kassly, Shree's dashboard,
 * which saves the lead: this route sends no email and stores nothing.
 * Setup and the payload's shape: CONTACT_SETUP.md. Order of checks:
 *   1. the shared schema (400 with field errors)
 *   2. honeypot or a sub-3-second submit: a fake success, nothing forwarded
 *   3. Cloudflare Turnstile, only when its two keys are set (400 verification_failed)
 *   4. the visitor's IP, only ever as a salted SHA-256 hash
 *   5. forward to Kassly (8 s timeout) and map its answer: any 2xx JSON reply is a
 *      success; a redirect or a non-JSON reply (a login page, a proxy's error page)
 *      is logged and treated as a failure
 * Missing Kassly settings or salt answer 503, so the form offers WhatsApp and email.
 * Nothing secret or internal (keys, Kassly's URL, error details) reaches the browser.
 */

// Runs on Node.js, the default: `export const runtime` isn't allowed with cacheComponents,
// and node:crypto above would fail on the edge anyway. POST handlers are never cached,
// and every answer also carries Cache-Control: no-store.

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 8000;
const dev = process.env.NODE_ENV !== "production";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The three required settings. Turnstile's keys are optional: see lib/turnstile.ts. */
function config() {
  const env = {
    KASSLY_INBOUND_URL: process.env.KASSLY_INBOUND_URL,
    KASSLY_INBOUND_SECRET: process.env.KASSLY_INBOUND_SECRET,
    IP_HASH_SALT: process.env.IP_HASH_SALT,
  };
  const missing = Object.entries(env)
    .filter(([, v]) => !v)
    .map(([k]) => k);
  return { env: env as Record<keyof typeof env, string>, missing };
}

function visitorIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "";
}

/** true: passed; false: Cloudflare said no; null: Cloudflare couldn't be asked. */
async function turnstileOk(token: string, secret: string, ip: string): Promise<boolean | null> {
  if (!token) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);
  try {
    const res = await fetch(SITEVERIFY, { method: "POST", body: form, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return null;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  // 1. The shared schema.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const parsed = callRequestSchema.safeParse(body);
  if (!parsed.success) return json({ error: "invalid", fieldErrors: fieldErrorsOf(parsed.error) }, 400);
  const { company_url, elapsedMs, turnstileToken, ...call } = parsed.data;

  // 2. Bots get a fake success and nothing is forwarded.
  if (company_url.trim() || elapsedMs < MIN_FILL_MS) {
    if (dev) console.info(`[contact] Dropped as spam (${company_url.trim() ? "honeypot filled" : `sent after ${elapsedMs}ms`}).`);
    return json({ ok: true });
  }

  const { env, missing } = config();
  if (missing.length) {
    console.error(`[contact] Not configured, missing: ${missing.join(", ")}. See CONTACT_SETUP.md.`);
    return json({ error: "unavailable" }, 503);
  }

  // 3. Turnstile, if it is on.
  const ip = visitorIp(request);
  const turnstile = turnstileKeys();
  /** True only when Turnstile is on and this request passed it. */
  let verified = false;
  if (turnstile) {
    const passed = await turnstileOk(turnstileToken, turnstile.secret, ip);
    if (passed === null) {
      console.error("[contact] Turnstile siteverify could not be reached.");
      return json({ error: "unavailable" }, 502);
    }
    if (!passed) return json({ error: "verification_failed" }, 400);
    verified = true;
  }

  // 4. The IP itself is never forwarded or kept.
  const ipHash = createHash("sha256").update(env.IP_HASH_SALT + ip).digest("hex");

  // 5. Kassly. `name` and `message` repeat the request in the fields Kassly's lead
  // list already shows; there is no email address to send.
  const payload = {
    source: "portfolio",
    businessName: call.businessName,
    phone: call.phone,
    whatsapp: call.whatsapp,
    wants: call.wants,
    /** The few words with "Something else"; left out otherwise. */
    otherWant: otherWantOf(call) || undefined,
    fit: call.fit,
    name: call.businessName,
    message: composeMessage(call),
    ipHash,
    verified,
  };
  let res: Response;
  try {
    res = await fetch(env.KASSLY_INBOUND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.KASSLY_INBOUND_SECRET}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
      // A redirect means the URL is wrong (or points at a login page): never follow it with the secret.
      redirect: "manual",
    });
  } catch (error) {
    console.error(`[contact] Kassly unreachable: ${error instanceof Error ? error.name : "unknown error"}.`);
    return json({ error: "unavailable" }, 502);
  }

  if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) {
    console.error(`[contact] Kassly redirected (${res.status || "opaque"}); check KASSLY_INBOUND_URL.`);
    return json({ error: "unavailable" }, 502);
  }
  if (res.status === 429) return json({ error: "rate_limited" }, 429);
  const isJson = /\bjson\b/i.test(res.headers.get("content-type") ?? "");
  if (res.ok) {
    if (isJson) return json({ ok: true });
    console.error(`[contact] Kassly answered ${res.status} without JSON (${res.headers.get("content-type") || "no content type"}); not counted as received.`);
    return json({ error: "unavailable" }, 502);
  }
  if (res.status === 400 && isJson) {
    const data = (await res.json().catch(() => ({}))) as { fieldErrors?: unknown; errors?: unknown };
    return json({ error: "invalid", fieldErrors: pickFieldErrors(data.fieldErrors ?? data.errors) }, 400);
  }
  console.error(`[contact] Kassly answered ${res.status}${isJson ? "" : " without JSON"}.`);
  return json({ error: "unavailable" }, 502);
}

/** Kassly's names for the form's fields, where they differ. */
const KASSLY_FIELDS: Record<string, CallField> = { name: "businessName" };

/** Kassly's field errors, kept to the form's own fields and plain strings. */
function pickFieldErrors(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const field = KASSLY_FIELDS[key] ?? key;
    if (!FIELD_ORDER.includes(field as CallField) || out[field]) continue;
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first) out[field] = first.slice(0, 200);
  }
  return out;
}
