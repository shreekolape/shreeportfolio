/**
 * Cloudflare Turnstile is optional, and on only when both its keys are set.
 * Server only: /contact asks here before handing the form its site key, and
 * /api/contact asks before checking a token, so the two always agree.
 */

let warned = false;

/** Both keys, or null when Turnstile is off. Only one of them is a mistake: warn (once per server) and stay off. */
export function turnstileKeys(): { siteKey: string; secret: string } | null {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (siteKey && secret) return { siteKey, secret };
  if ((siteKey || secret) && !warned) {
    warned = true;
    console.warn(
      `[contact] Turnstile is off: ${siteKey ? "TURNSTILE_SECRET_KEY" : "NEXT_PUBLIC_TURNSTILE_SITE_KEY"} is missing. Set both keys or neither. See CONTACT_SETUP.md.`,
    );
  }
  return null;
}
