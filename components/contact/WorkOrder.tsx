"use client";

import Script from "next/script";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { contact } from "@/content/contact";
import { site } from "@/content/site";
import { FIELD_ORDER, LIMITS, validateBrief, type ContactField, type FieldErrors, type ProjectType } from "@/lib/contact-schema";
import { gsap } from "@/lib/gsap";
import { readStorage, writeStorage } from "@/lib/storage";
import { PUNE_TIME_ZONE } from "@/lib/time";
import { prefersReducedMotion } from "@/lib/typography";
import { AccentText } from "@/components/type/AccentText";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { CtaArrow } from "@/components/ui/CtaArrow";
import { Magnetic } from "@/components/ui/Magnetic";
import { Stamp } from "@/components/ui/Stamp";

type Status = "idle" | "sending" | "success" | "error" | "rate_limited" | "verification_failed" | "invalid";
type Values = Record<Exclude<ContactField, "projectType">, string> & { projectType: ProjectType | "" };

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
const JOB_KEY = "sk-job";
const EMPTY: Values = { name: "", email: "", phone: "", business: "", website: "", projectType: "", brief: "" };
const idOf = (field: ContactField) => `brief-${field}`;

/** SK-{DDMM}-{3 random digits}, once per visit (Pune date): the job sheet's number. */
function jobNumber(): string {
  const saved = readStorage(JOB_KEY, "session");
  if (saved && /^SK-\d{4}-\d{3}$/.test(saved)) return saved;
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: PUNE_TIME_ZONE, day: "2-digit", month: "2-digit" })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  const job = `SK-${p.day}${p.month}-${String(Math.floor(Math.random() * 1000)).padStart(3, "0")}`;
  writeStorage(JOB_KEY, job, "session");
  return job;
}

const today = () =>
  new Intl.DateTimeFormat("en-GB", { timeZone: PUNE_TIME_ZONE, day: "2-digit", month: "short", year: "numeric" }).format(new Date());

/**
 * The brief form and the job sheet beside it, which fills in as the visitor
 * types. A brief goes to /api/contact (and from there to Kassly); this
 * component only collects, validates and reports. Spam checks are invisible:
 * a honeypot field, a minimum time on the form and, when the server passes
 * its site key, Cloudflare Turnstile, whose script loads only here. Errors
 * appear after a field is left or on submit; on success the form gives way
 * to a confirmation.
 */
export function WorkOrder({ turnstileSiteKey: siteKey }: { turnstileSiteKey?: string }) {
  const { fields: f, ...form } = contact.form;
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(0);
  const widgetBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef("");

  const [values, setValues] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [job, setJob] = useState("");
  const [date, setDate] = useState("");

  const sending = status === "sending";
  const found = useMemo(() => validateBrief(values), [values]);
  const errorOf = (field: ContactField) => ((touched[field] || submitted) && found[field]) || serverErrors[field];

  // Client only: the time trap starts, and the number and date belong to this visit.
  useEffect(() => {
    startedAt.current = Date.now();
    const id = requestAnimationFrame(() => {
      setJob(jobNumber());
      setDate(today());
    });
    return () => cancelAnimationFrame(id);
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

  const set = (field: ContactField, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (serverErrors[field]) setServerErrors((e) => ({ ...e, [field]: undefined }));
    if (status !== "idle" && status !== "sending") setStatus("idle");
  };
  const touch = (field: ContactField) => setTouched((t) => (t[field] ? t : { ...t, [field]: true }));

  const focusField = (field: ContactField) => {
    const root = formRef.current;
    const target =
      field === "projectType"
        ? (root?.querySelector<HTMLInputElement>('input[name="projectType"]:checked') ??
          root?.querySelector<HTMLInputElement>('input[name="projectType"]'))
        : root?.querySelector<HTMLElement>(`#${idOf(field)}`);
    target?.focus();
  };

  /** The form steps aside, then the confirmation takes its place (instantly under reduced motion). */
  const succeed = () => {
    const el = formRef.current;
    if (!el || prefersReducedMotion()) return setStatus("success");
    gsap.to(el, { autoAlpha: 0, y: -12, duration: 0.3, ease: "power2.in", onComplete: () => setStatus("success") });
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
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
      if (res.ok && data.ok) return succeed();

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

  // Success: the confirmation rises in and takes focus; the job sheet takes its RECEIVED stamp.
  useEffect(() => {
    if (status !== "success") return;
    const done = doneRef.current;
    done?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    const sheet = sheetRef.current;
    if (!done || !sheet || prefersReducedMotion()) return;
    const tl = gsap
      .timeline()
      // Opacity, not autoAlpha: hiding it (visibility) would drop the focus just given to its heading.
      .fromTo(done, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" })
      .to(sheet, { y: -18, duration: 0.3, ease: "power2.out" }, 0)
      .fromTo(
        sheet.querySelector("[data-stamp]"),
        { scale: 2.4, rotation: -26, autoAlpha: 0 },
        { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.32, ease: "power3.in" },
        0.15,
      )
      .to(sheet, { y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
    return () => {
      tl.kill();
      gsap.set([done, sheet], { clearProps: "transform,opacity" });
    };
  }, [status]);

  const describe = (field: ContactField, extra?: string) => {
    const ids = [errorOf(field) ? `${idOf(field)}-error` : "", extra ?? ""].filter(Boolean).join(" ");
    return { "aria-invalid": Boolean(errorOf(field)), "aria-describedby": ids || undefined };
  };
  const textField = (field: Exclude<ContactField, "projectType" | "brief">) => ({
    id: idOf(field),
    name: field,
    value: values[field],
    readOnly: sending,
    onChange: (e: { target: { value: string } }) => set(field, e.target.value),
    onBlur: () => touch(field),
    className: "brief-input",
    ...describe(field),
  });

  const message: Record<Status, string> = {
    idle: "",
    sending: form.sending,
    success: `${form.success.heading.replace(/\*/g, "")} ${form.success.line}`,
    error: form.error,
    rate_limited: form.rateLimited,
    verification_failed: form.verificationFailed,
    invalid: form.invalid,
  };
  const alert = status === "error" || status === "rate_limited" || status === "verification_failed" ? message[status] : "";
  const fallbacks = status === "error" || status === "rate_limited";
  const chosen = f.projectType.options.find((o) => o.value === values.projectType)?.label ?? "";
  const briefCount = values.brief.trim().length;

  return (
    <div className="sheet mt-16 items-start gap-y-16">
      {siteKey && <Script src={TURNSTILE_SRC} strategy="afterInteractive" onReady={renderWidget} />}

      {/* Announces every state change; the visible messages sit where they apply. */}
      <p role="status" aria-live="polite" className="sr-only">
        {message[status]}
      </p>

      {status === "success" ? (
        <div ref={doneRef} className="brief-done col-span-full lg:col-span-7">
          <div className="section-head">
            <p className="section-head-label t-mono">
              <b>{job}</b> / {form.sheet.received}
            </p>
            <h2 tabIndex={-1} className="t-h2 outline-none">
              <AccentText text={form.success.heading} />
            </h2>
          </div>
          <p className="t-lead mt-8 max-w-xl text-ink-2">{form.success.line}</p>
        </div>
      ) : (
        <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={sending} className="col-span-full lg:col-span-7">
          <Row id={idOf("name")} label={f.name.label} error={errorOf("name")}>
            <input type="text" autoComplete="name" required {...textField("name")} />
          </Row>
          <div className="brief-pair">
            <Row id={idOf("email")} label={f.email.label} error={errorOf("email")}>
              <input type="email" autoComplete="email" inputMode="email" required {...textField("email")} />
            </Row>
            <Row id={idOf("phone")} label={f.phone.label} error={errorOf("phone")}>
              <input type="tel" autoComplete="tel" inputMode="tel" required maxLength={LIMITS.phone} {...textField("phone")} />
            </Row>
          </div>
          <div className="brief-pair">
            <Row id={idOf("business")} label={f.business.label} hint={f.business.optional} error={errorOf("business")}>
              <input type="text" autoComplete="organization" {...textField("business")} />
            </Row>
            <Row id={idOf("website")} label={f.website.label} hint={f.website.optional} error={errorOf("website")}>
              <input type="text" inputMode="url" autoComplete="url" spellCheck={false} placeholder={f.website.placeholder} {...textField("website")} />
            </Row>
          </div>
          <Row id={idOf("projectType")} label={f.projectType.label} error={errorOf("projectType")} group>
            {f.projectType.options.map((o) => (
              <ChipRadio
                key={o.value}
                name="projectType"
                value={o.value}
                label={o.label}
                checked={values.projectType === o.value}
                disabled={sending}
                onSelect={() => set("projectType", o.value)}
                onBlur={() => touch("projectType")}
              />
            ))}
          </Row>
          <Row id={idOf("brief")} label={f.brief.label} error={errorOf("brief")}>
            <textarea
              id={idOf("brief")}
              name="brief"
              rows={5}
              required
              value={values.brief}
              readOnly={sending}
              placeholder={f.brief.placeholder}
              onChange={(e) => set("brief", e.target.value)}
              onBlur={() => touch("brief")}
              className="brief-input brief-message"
              {...describe("brief", `${idOf("brief")}-count`)}
            />
            <p id={`${idOf("brief")}-count`} className="t-mono brief-count" data-over={briefCount > LIMITS.brief.max ? "" : undefined}>
              {f.brief.counter.replace("{count}", String(briefCount)).replace("{max}", String(LIMITS.brief.max))}
            </p>
          </Row>

          {/* Honeypot: off screen (not display:none, which bots skip), out of the tab order and hidden from assistive tech. */}
          <div aria-hidden="true" className="brief-honeypot">
            <label htmlFor="brief-company-url">{form.honeypot}</label>
            <input ref={honeypotRef} id="brief-company-url" name="company_url" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          {/* Turnstile: invisible unless Cloudflare needs the visitor to click. */}
          {siteKey && <div ref={widgetBox} className="brief-turnstile" />}

          {alert && (
            <div className="brief-alert">
              <p className="t-small text-accent">{alert}</p>
              {fallbacks && (
                <p className="t-small mt-2 flex flex-wrap gap-x-5 gap-y-1">
                  <a href={site.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="text-link">
                    {form.fallback.whatsapp} ↗
                  </a>
                  <a href={`mailto:${site.contact.email}`} className="text-link">
                    {form.fallback.email}
                  </a>
                </p>
              )}
            </div>
          )}

          <div className="mt-10">
            <Magnetic strength={0.4}>
              {/* aria-disabled, not disabled: a disabled button drops keyboard focus mid-send. onSubmit ignores repeats. */}
              <button type="submit" aria-disabled={sending} className="cta aria-disabled:cursor-wait aria-disabled:opacity-60">
                <span className="cta-label">{sending ? form.sending : form.submit}</span>
                <CtaArrow />
              </button>
            </Magnetic>
          </div>
        </form>
      )}

      <aside aria-label={form.sheet.title} className="col-span-full lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-5">
        <div ref={sheetRef} className="job-sheet">
          {["0% 0%", "100% 0%", "0% 100%", "100% 100%"].map((pos) => {
            const [left, top] = pos.split(" ");
            return <span key={pos} aria-hidden="true" className="reg-mark frame-mark" style={{ left, top }} />;
          })}
          <div className="flex items-baseline justify-between gap-4 border-b border-line-strong pb-3">
            <p className="t-mono text-ink">{form.sheet.title}</p>
            <p className="t-mono text-accent">
              {form.sheet.job} {job || "SK-----"}
            </p>
          </div>
          <dl className="mt-2">
            <Line label={form.sheet.date} value={date} />
            <Line label={f.name.label} value={values.name} />
            <Line label={f.email.label} value={values.email} />
            <Line label={f.phone.label} value={values.phone} />
            <Line label={f.business.label} value={values.business} />
            <Line label={f.projectType.label} value={chosen} />
            <Line label={f.brief.label} value={values.brief.length > 80 ? `${values.brief.slice(0, 80).trimEnd()}…` : values.brief} tall />
          </dl>
          {status === "success" && <Stamp label={form.sheet.received} className="job-stamp" />}
        </div>
      </aside>
    </div>
  );
}

/** One row of the brief: a Geist label, then its field. */
function Row({
  id,
  label,
  hint,
  error,
  group,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  group?: boolean;
  children: ReactNode;
}) {
  const head = (
    <>
      {label}
      {hint && <span className="font-normal text-muted"> · {hint}</span>}
    </>
  );
  const message = error && (
    <p id={`${id}-error`} className="t-small mt-2 text-accent">
      {error}
    </p>
  );
  return group ? (
    <fieldset className="brief-row" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="brief-label float-left w-full">{head}</legend>
      <div className="clear-both flex flex-wrap gap-2.5 pt-4">{children}</div>
      {message}
    </fieldset>
  ) : (
    <div className="brief-row">
      <label htmlFor={id} className="brief-label">
        {head}
      </label>
      {children}
      {message}
    </div>
  );
}

/** One line of the job sheet: the value as typed, or a faint dotted placeholder. */
function Line({ label, value, tall }: { label: string; value: string; tall?: boolean }) {
  return (
    <div className="job-line">
      <dt className="t-mono text-muted">{label}</dt>
      <dd className={`job-value ${tall ? "job-tall" : ""}`} data-empty={value.trim() ? undefined : ""}>
        {value}
      </dd>
    </div>
  );
}
