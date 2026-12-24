# Contact form setup (Kassly, with optional Turnstile)

Every call request from `/contact` goes to **Kassly**, which saves the lead. The portfolio
itself sends no email and stores nothing (`app/api/contact/route.ts` only validates,
checks for spam and forwards).

Three variables are required: `KASSLY_INBOUND_URL`, `KASSLY_INBOUND_SECRET` and
`IP_HASH_SALT`. Until all three are set, the form answers with its fallback: an error
message with a WhatsApp link and an email link. The page never breaks.

The two Turnstile keys are optional. The form works without them, and setting both turns
verification on with no code change (see [Turnstile](#2-turnstile-optional)).

## Variables

| Name | Required | What it is |
| --- | --- | --- |
| `KASSLY_INBOUND_URL` | Yes | Kassly's inbound endpoint, e.g. `https://<kassly-domain>/api/inbound` |
| `KASSLY_INBOUND_SECRET` | Yes | The shared secret; must match the value set in Kassly. Sent as `Authorization: Bearer …` |
| `IP_HASH_SALT` | Yes | Random salt for hashing visitor IPs: `openssl rand -hex 32` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Turnstile site key (public, used in the browser) |
| `TURNSTILE_SECRET_KEY` | Optional | Turnstile secret key (server only) |

Set them in `.env.local` for local development, and in Vercel → Project → Settings →
Environment Variables for production. Redeploy after changing them on Vercel
(`/contact` is built ahead of time, so adding or removing the Turnstile keys needs a fresh build).

## 1. Kassly

1. In Kassly, set the inbound secret, then put the same value in `KASSLY_INBOUND_SECRET`.
2. Put Kassly's inbound URL in `KASSLY_INBOUND_URL`.

What the portfolio sends (JSON, `POST`):

```json
{
  "source": "portfolio",
  "businessName": "Kova Café",
  "phone": "+91 98765 43210",
  "whatsapp": true,
  "wants": ["website", "ordering-booking"],
  "fit": { "type": "cafe", "problem": 2, "stage": "none" },
  "name": "Kova Café",
  "message": "Café & restaurant. Problem: Orders and bookings come by phone. Stage: No website yet. Wants: Website, Ordering or booking requests. WhatsApp: yes.",
  "ipHash": "…",
  "verified": true
}
```

- `phone` is the number as typed, with `+91 ` in front unless it was typed with its own `+` code.
- `wants` is one or more of `website`, `store`, `mobile-app`, `web-app`, `ordering-booking`,
  `admin-panel`, `redesign`, `maintenance`, `other`, `not-sure` (in that order).
- `otherWant` (up to 120 characters) is sent only when `wants` has `other` and the visitor
  wrote something; it also appears in `message` ("Something else (…)").
- `fit` is the fit finder's answers, or `null` when the visitor skipped it. `type` is one of
  `cafe`, `clinic`, `store`, `wholesale`, `cause`, `magazine`, `startup`; `problem` is 1–3 (the
  option's position for that type, labels in `content/fit.ts`); `stage` is `none`,
  `underperforming` or `system`.
- `name` repeats `businessName` and `message` is a plain-text summary of the rest, for the
  fields Kassly's lead list already shows. There is no `email`.
- `ipHash` is `sha256(IP_HASH_SALT + ip)` in hex; the raw IP is never sent or kept.
- `verified` is `true` only when Turnstile is on and this request passed it.

How Kassly's answers reach the visitor:

| Kassly | Visitor sees |
| --- | --- |
| Any `2xx` with a JSON body (e.g. `201 {"ok":true,"id":"…"}`) | Success ("Thanks, <business name>. I'll call you within a day.") |
| `400` with JSON field errors (`fieldErrors` or `errors`; `name` maps to the business name) | The errors on the matching fields |
| `429` | "Too many requests from this connection. Please try again later, or message me on WhatsApp." |
| A redirect (`3xx`), a `2xx` that isn't JSON, anything else, or no answer in 8 s | The error message with WhatsApp and email links |

Redirects are never followed (the secret would go with them) and, like non-JSON replies,
are logged on the server: both usually mean `KASSLY_INBOUND_URL` points at the wrong page.

## 2. Turnstile (optional)

| Keys set | What happens |
| --- | --- |
| Neither | No widget and no token check. Every other spam check still runs |
| Both | The widget loads on `/contact`, and every request's token is verified on the server |
| Only one | Treated as a mistake: the server logs a warning naming the missing key, and Turnstile stays off. The form still works |

To turn it on, set both keys and redeploy. No code change is needed.

1. Cloudflare dashboard → Turnstile → Add widget.
2. Hostnames: your production domain (and the `*.vercel.app` domain if you use it). Add
   `localhost` only if you want to test with the real keys locally.
3. Widget mode: **Managed** (or Invisible). The form renders it with
   `appearance: "interaction-only"`, so it stays hidden unless Cloudflare needs a click.
4. Copy the site key and the secret key into the two variables above.

For local development, Cloudflare publishes always-pass test keys: see the "Testing" page
of the Turnstile docs (a test site key that always passes, and a test secret key that
always passes).

## Spam protection (already built in)

- Shared validation (`lib/contact-schema.ts`) in the browser and on the server.
- A hidden honeypot field (`company_url`) and a 3-second minimum on the form. Either one
  answers with a fake success and forwards nothing (logged in development only).
- Cloudflare Turnstile, only when its two keys are set.
- Rate limiting is Kassly's, not this route's: more than 5 requests an hour from one `ipHash`, or
  60 an hour in total, answers `429`, which is passed on to the visitor.
