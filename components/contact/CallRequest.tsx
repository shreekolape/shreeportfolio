"use client";

import Script from "next/script";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { contact } from "@/content/contact";
import { fit as fitCopy, fitSummary, WANTS, type FitAnswers, type Want } from "@/content/fit";
import { site, visibleSocials } from "@/content/site";
import { FIELD_ORDER, LIMITS, validateCall, type CallField, type FieldErrors } from "@/lib/contact-schema";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";
import { ChipCheck } from "@/components/ui/ChipCheck";
import { CtaArrow } from "@/components/ui/CtaArrow";
import { Magnetic } from "@/components/ui/Magnetic";
import { Stamp } from "@/components/ui/Stamp";

type Status = "idle" | "sending" | "success" | "error" | "rate_limited" | "verification_failed" | "invalid";

/** The few Turnstile calls used here (explicit rendering). */
type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** How long a submit waits for Turnstile to hand over its token. */
const TOKEN_WAIT_MS = 6000;
const idOf = (field: CallField) => `call-${field}`;

/**
 * The call request: business name, a number (with +91 unless typed with its
 * own code), whether it's on WhatsApp, and what to build ("Something else"
 * opens an optional few words under the chips). The fit finder's
 * answers, when given, go along with it and are summed up above the button.
 * A request goes to /api/contact (and from there to Kassly); this component
 * only collects, validates and reports. Spam checks are invisible: a honeypot
 * field, a minimum time on the form and, when the server passes its site key,
 * Cloudflare Turnstile, whose script loads only here. Errors appear after a
 * field is left or on submit. On success the thanks takes the form's place,
 * in the same space, so nothing below moves.
 */
export function CallRequest({
  turnstileSiteKey: siteKey,
  fit,
  wants,
  onWantsChange,
}: {
  turnstileSiteKey?: string;
  /** The fit finder's answers, or null when it was skipped. */
  fit: FitAnswers | null;
  wants: readonly Want[];
  onWantsChange: (wants: Want[]) => void;
}) {
  const { fields: f, ...copy } = contact.call;
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(0);
  const widgetBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef("");

  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState(true);
  const [otherWant, setOtherWant] = useState("");
  const [touched, setTouched] = useState<Partial<Record<CallField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [sentName, setSentName] = useState("");

  const sending = status === "sending";
  const success = status === "success";
  const otherOn = wants.includes("other");
  /** The few words go only with "Something else". */
  const other = otherOn ? otherWant : "";
  const values = { businessName, phone, whatsapp, wants: [...wants], otherWant: other, fit };
  const found = useMemo(
    () => validateCall({ businessName, phone, whatsapp, wants: [...wants], otherWant: other, fit }),
    [businessName, phone, whatsapp, wants, other, fit],
  );
  const errorOf = (field: CallField) => ((touched[field] || submitted) && found[field]) || serverErrors[field];
  /** A number typed with its own country code replaces the +91. */
  const ownCode = phone.trimStart().startsWith("+");

  // The time trap starts on the client.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Turnstile: rendered once the script is ready, removed with the form.
  const renderWidget = useCallback(() => {
    const box = widgetBox.current;
    if (!siteKey || !box || !window.turnstile || widgetId.current) return;
    widgetId.current = window.turnstile.render(box, {
      sitekey: siteKey,
      theme: "light",
      appearance: "interaction-only",
      size: "flexible",
      callback: (t: string) => {
        token.current = t;
      },
      "expired-callback": () => {
        token.current = "";
      },
      "error-callback": () => {
        token.current = "";
      },
    });
  }, [siteKey]);
  const resetWidget = useCallback(() => {
    token.current = "";
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);
  useEffect(
    () => () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    },
    [],
  );

  /** The current token, waiting briefly while Turnstile is still working; empty at once when it is off. */
  const awaitToken = async () => {
    if (!siteKey) return "";
    const until = Date.now() + TOKEN_WAIT_MS;
    while (!token.current && Date.now() < until) await new Promise((r) => setTimeout(r, 100));
    return token.current;
  };

  /** Any edit clears that field's server error and the last attempt's message. */
  const edited = (field?: CallField) => {
    if (field && serverErrors[field]) setServerErrors((e) => ({ ...e, [field]: undefined }));
    if (status !== "idle" && status !== "sending") setStatus("idle");
  };
  const touch = (field: CallField) => setTouched((t) => (t[field] ? t : { ...t, [field]: true }));

  const toggleWant = (want: Want, on: boolean) => {
    onWantsChange(WANTS.filter((w) => (w === want ? on : wants.includes(w))));
    edited("wants");
  };

  const focusField = (field: CallField) => {
    const root = formRef.current;
    const target = field === "wants" ? root?.querySelector<HTMLInputElement>('input[name="wants"]') : root?.querySelector<HTMLElement>(`#${idOf(field)}`);
    target?.focus();
  };

  /** The form steps aside (it keeps its space), then the thanks takes its place. Instant under reduced motion. */
  const succeed = () => {
    const el = formRef.current;
    if (!el || prefersReducedMotion()) return setStatus("success");
    gsap.to(el, { autoAlpha: 0, y: -12, duration: 0.3, ease: "power2.in", onComplete: () => setStatus("success") });
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || success) return;
    setSubmitted(true);
    setServerErrors({});
    const first = FIELD_ORDER.find((k) => found[k]);
    if (first) {
      setStatus("invalid");
      focusField(first);
      return;
    }

    setStatus("sending");
    const turnstileToken = await awaitToken();
    if (siteKey && !turnstileToken) {
      setStatus("verification_failed");
      resetWidget();
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          company_url: honeypotRef.current?.value ?? "",
          elapsedMs: Math.max(0, Date.now() - startedAt.current),
          turnstileToken,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fieldErrors?: FieldErrors };
      if (res.ok && data.ok) {
        setSentName(businessName.trim());
        return succeed();
      }

      // Tokens are single use: every failed attempt needs a fresh one.
      resetWidget();
      if (res.status === 429) return setStatus("rate_limited");
      if (data.error === "verification_failed") return setStatus("verification_failed");
      const fieldErrors = data.fieldErrors ?? {};
      const bad = FIELD_ORDER.find((k) => fieldErrors[k]);
      if (res.status === 400 && bad) {
        setServerErrors(fieldErrors);
        setStatus("invalid");
        focusField(bad);
        return;
      }
      setStatus("error");
    } catch {
      resetWidget();
      setStatus("error");
    }
  };

  // Success: the thanks rises in and takes focus, then the RECEIVED stamp lands.
  useEffect(() => {
    if (!success) return;
    const done = doneRef.current;
    done?.querySelector<HTMLElement>("[data-done-focus]")?.focus({ preventScroll: true });
    if (!done || prefersReducedMotion()) return;
    const tl = gsap
      .timeline()
      // Opacity, not autoAlpha: hiding it (visibility) would drop the focus just given to its heading.
      .fromTo(done, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" })
      .fromTo(
        done.querySelector("[data-stamp]"),
        { scale: 2.4, rotation: -26, autoAlpha: 0 },
        { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.32, ease: "power3.in" },
        0.25,
      );
    return () => {
      tl.kill();
      gsap.set(done, { clearProps: "transform,opacity" });
    };
  }, [success]);

  const describe = (field: CallField, extra?: string) => {
    const ids = [extra ?? "", errorOf(field) ? `${idOf(field)}-error` : ""].filter(Boolean).join(" ");
    return { "aria-invalid": Boolean(errorOf(field)), "aria-describedby": ids || undefined };
  };

  const thanks = copy.success.heading.replace("{name}", sentName);
  const message: Record<Status, string> = {
    idle: "",
    sending: copy.sending,
    success: thanks,
    error: copy.error,
    rate_limited: copy.rateLimited,
    verification_failed: copy.verificationFailed,
    invalid: copy.invalid,
  };
  const alert = status === "error" || status === "rate_limited" || status === "verification_failed" ? message[status] : "";
  const fallbacks = status === "error" || status === "rate_limited";
  const instagram = visibleSocials.find((s) => s.label === "Instagram");

  return (
    <div className="call-stage">
      {siteKey && <Script src={TURNSTILE_SRC} strategy="afterInteractive" onReady={renderWidget} />}

      {/* Announces every state change; the visible messages sit where they apply. */}
      <p role="status" aria-live="polite" className="sr-only">
        {message[status]}
      </p>

      {/* Kept after success (hidden and inert) so the section holds its height and nothing below shifts. */}
      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        aria-busy={sending}
        aria-labelledby="call-heading"
        inert={success}
        data-gone={success || undefined}
        className="call-form"
      >
        <Row id={idOf("businessName")} label={f.businessName.label} error={errorOf("businessName")}>
          <input
            id={idOf("businessName")}
            name="businessName"
            type="text"
            autoComplete="organization"
            required
            maxLength={LIMITS.businessName.max + 20}
            value={businessName}
            readOnly={sending}
            onChange={(e) => {
              setBusinessName(e.target.value);
              edited("businessName");
            }}
            onBlur={() => touch("businessName")}
            className="call-input"
            {...describe("businessName")}
          />
        </Row>

        <Row
          id={idOf("phone")}
          label={f.phone.label}
          error={errorOf("phone")}
          after={
            <label className="call-check">
              <input
                type="checkbox"
                name="whatsapp"
                checked={whatsapp}
                disabled={sending}
                onChange={(e) => {
                  setWhatsapp(e.target.checked);
                  edited();
                }}
              />
              <span>{f.whatsapp.label}</span>
            </label>
          }
        >
          <div className="call-phone" data-own={ownCode || undefined}>
            {!ownCode && (
              <span id="call-phone-prefix" className="call-prefix">
                {f.phone.prefix}
              </span>
            )}
            <input
              id={idOf("phone")}
              name="phone"
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              required
              maxLength={LIMITS.phone}
              value={phone}
              readOnly={sending}
              onChange={(e) => {
                setPhone(e.target.value);
                edited("phone");
              }}
              onBlur={() => touch("phone")}
              className="call-input"
              {...describe("phone", ownCode ? undefined : "call-phone-prefix")}
            />
          </div>
        </Row>

        <fieldset
          className="call-row"
          aria-describedby={errorOf("wants") ? `${idOf("wants")}-error` : undefined}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) touch("wants");
          }}
        >
          <legend className="call-label float-left w-full">{f.wants.label}</legend>
          <div className="call-chips clear-both">
            {WANTS.map((w) => (
              <ChipCheck
                key={w}
                name="wants"
                value={w}
                label={fitCopy.wants[w]}
                checked={wants.includes(w)}
                disabled={sending}
                onToggle={(on) => toggleWant(w, on)}
              />
            ))}
          </div>
          <FieldError id={idOf("wants")} error={errorOf("wants")} />
          {otherOn && (
            <div className="call-other">
              <label htmlFor={idOf("otherWant")} className="call-label">
                {f.otherWant.label}
              </label>
              <input
                id={idOf("otherWant")}
                name="otherWant"
                type="text"
                autoComplete="off"
                maxLength={LIMITS.otherWant}
                value={otherWant}
                readOnly={sending}
                onChange={(e) => {
                  setOtherWant(e.target.value);
                  edited("otherWant");
                }}
                onBlur={() => touch("otherWant")}
                className="call-input"
                {...describe("otherWant")}
              />
              <FieldError id={idOf("otherWant")} error={errorOf("otherWant")} />
            </div>
          )}
        </fieldset>

        {/* Honeypot: off screen (not display:none, which bots skip), out of the tab order and hidden from assistive tech. */}
        <div aria-hidden="true" className="call-honeypot">
          <label htmlFor="call-company-url">{copy.honeypot}</label>
          <input ref={honeypotRef} id="call-company-url" name="company_url" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        {/* Turnstile: invisible unless Cloudflare needs the visitor to click. */}
        {siteKey && <div ref={widgetBox} className="call-turnstile" />}

        {fit && (
          <p className="call-summary">
            <span className="text-muted">{copy.summary.lead}</span> {fitSummary(fit)}
            <a href="#fit" className="text-link call-summary-change">
              {copy.summary.change}
            </a>
          </p>
        )}

        {alert && (
          <div className="call-alert">
            <p className="t-small text-accent">{alert}</p>
            {fallbacks && (
              <p className="t-small mt-2 flex flex-wrap gap-x-5 gap-y-1">
                <a href={site.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="text-link">
                  {copy.fallback.whatsapp} ↗
                </a>
                <a href={`mailto:${site.contact.email}`} className="text-link">
                  {copy.fallback.email}
                </a>
                {instagram && (
                  <a href={instagram.href} target="_blank" rel="noopener noreferrer" className="text-link">
                    {instagram.label} ↗
                  </a>
                )}
              </p>
            )}
          </div>
        )}

        <div className="call-submit">
          <Magnetic strength={0.4}>
            {/* aria-disabled, not disabled: a disabled button drops keyboard focus mid-send. onSubmit ignores repeats. */}
            <button type="submit" aria-disabled={sending} className="cta aria-disabled:cursor-wait aria-disabled:opacity-60">
              <span className="cta-label">{sending ? copy.sending : copy.submit}</span>
              <CtaArrow />
            </button>
          </Magnetic>
          <p className="t-small text-muted">{copy.privacy}</p>
        </div>
      </form>

      {success && (
        <div ref={doneRef} className="call-done">
          <h3 data-done-focus tabIndex={-1} className="call-done-heading outline-none">
            {thanks}
          </h3>
          <Stamp label={copy.success.stamp} className="call-stamp" />
        </div>
      )}
    </div>
  );
}

/** One row of the form: a Geist label, then its field, any error, and anything that goes with it. */
function Row({ id, label, error, after, children }: { id: string; label: string; error?: string; after?: ReactNode; children: ReactNode }) {
  return (
    <div className="call-row">
      <label htmlFor={id} className="call-label">
        {label}
      </label>
      {children}
      <FieldError id={id} error={error} />
      {after}
    </div>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p id={`${id}-error`} className="t-small mt-2 text-accent">
      {error}
    </p>
  ) : null;
}
