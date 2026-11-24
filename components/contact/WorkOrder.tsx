"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { contact } from "@/content/contact";
import {
  isJobNumber,
  projectTypes,
  timelines,
  validateContact,
  type ContactErrors,
  type ContactPayload,
} from "@/lib/contactSchema";
import { gsap } from "@/lib/gsap";
import { readStorage, writeStorage } from "@/lib/storage";
import { PUNE_TIME_ZONE } from "@/lib/time";
import { prefersReducedMotion } from "@/lib/typography";
import { ChipRadio } from "@/components/ui/ChipRadio";
import { Magnetic } from "@/components/ui/Magnetic";
import { Stamp } from "@/components/ui/Stamp";

type Status = "idle" | "sending" | "success" | "error";
const JOB_KEY = "sk-job";
const EMPTY: ContactPayload = { name: "", email: "", projectType: "", timeline: "", message: "", jobNumber: "" };

/** SK-{DDMM}-{3 random digits}, once per visit (Pune date). */
function jobNumber(): string {
  const saved = readStorage(JOB_KEY, "session");
  if (saved && isJobNumber(saved)) return saved;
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

/** The brief form, and the job sheet beside it that fills in as the visitor types. */
export function WorkOrder() {
  const { fields: f, ...form } = contact.form;
  const formRef = useRef<HTMLFormElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<ContactPayload>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [job, setJob] = useState("");
  const [date, setDate] = useState("");

  // Client only: the number and date belong to this visit, not to the prerendered page.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setJob(jobNumber());
      setDate(today());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const set = (key: keyof ContactPayload, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (status === "success" || status === "error") setStatus("idle");
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const website = String(new FormData(e.currentTarget).get("website") ?? "");
    const payload = { ...values, jobNumber: job };
    const found = validateContact(payload);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, website }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  // The sheet slides up and settles as the RECEIVED stamp lands.
  useEffect(() => {
    const el = sheetRef.current;
    if (status !== "success" || !el || prefersReducedMotion()) return;
    const tl = gsap
      .timeline()
      .to(el, { y: -18, duration: 0.3, ease: "power2.out" })
      .fromTo(
        el.querySelector("[data-stamp]"),
        { scale: 2.4, rotation: -26, autoAlpha: 0 },
        { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.32, ease: "power3.in" },
        0.15,
      )
      .to(el, { y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
    return () => {
      tl.kill();
      gsap.set(el, { clearProps: "transform" });
    };
  }, [status]);

  const aria = (name: keyof ContactPayload) => ({
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <div className="sheet mt-16 items-start gap-y-16">
      <form ref={formRef} onSubmit={onSubmit} noValidate className="col-span-full lg:col-span-7">
        <Row n={1} id="name" label={f.name.label} error={errors.name}>
          <input id="name" name="name" type="text" autoComplete="name" required value={values.name} onChange={(e) => set("name", e.target.value)} className="brief-input" {...aria("name")} />
        </Row>
        <Row n={2} id="email" label={f.email.label} error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" required value={values.email} onChange={(e) => set("email", e.target.value)} className="brief-input" {...aria("email")} />
        </Row>
        <Row n={3} id="projectType" label={f.projectType.label} error={errors.projectType} group>
          {projectTypes.map((type) => (
            <ChipRadio key={type} name="projectType" value={type} checked={values.projectType === type} onSelect={() => set("projectType", type)} />
          ))}
        </Row>
        <Row n={4} id="timeline" label={f.timeline.label} hint={f.timeline.optional} error={errors.timeline} group>
          {timelines.map((t) => (
            <ChipRadio
              key={t}
              name="timeline"
              value={t}
              checked={values.timeline === t}
              onSelect={() => set("timeline", t)}
              onClear={() => set("timeline", "")}
            />
          ))}
        </Row>
        <Row n={5} id="message" label={f.message.label} error={errors.message}>
          <textarea id="message" name="message" rows={4} required value={values.message} onChange={(e) => set("message", e.target.value)} className="brief-input brief-message" {...aria("message")} />
        </Row>

        {/* Honeypot: hidden from people and assistive tech. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Magnetic strength={0.4}>
            <button type="submit" data-sound="" disabled={status === "sending"} className="cta disabled:opacity-60">
              <span aria-hidden="true" className="cta-fill chrome-ice" />
              <span aria-hidden="true" className="chip-dot" />
              <span className="cta-label">{status === "sending" ? form.sending : form.submit}</span>
            </button>
          </Magnetic>
          <p role="status" aria-live="polite" className="t-small max-w-md">
            {status === "success" && (
              <>
                {form.success} {form.received.replace("{job}", job)}
              </>
            )}
            {status === "error" && <span className="text-[#ffb4a8]">{form.error}</span>}
          </p>
        </div>
      </form>

      <aside aria-label={form.sheet.title} className="col-span-full lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-5">
        <div ref={sheetRef} className="job-sheet">
          {["0% 0%", "100% 0%", "0% 100%", "100% 100%"].map((pos) => {
            const [left, top] = pos.split(" ");
            return <span key={pos} aria-hidden="true" className="reg-mark frame-mark" style={{ left, top }} />;
          })}
          <div className="flex items-baseline justify-between gap-4 border-b border-line-strong pb-3">
            <p className="t-mono text-ink">{form.sheet.title}</p>
            <p className="t-mono text-neon">
              {form.sheet.job} {job || "SK-----"}
            </p>
          </div>
          <dl className="mt-2">
            <Line label={form.sheet.date} value={date} />
            <Line label={f.name.label} value={values.name} />
            <Line label={f.email.label} value={values.email} />
            <Line label={f.projectType.label} value={values.projectType} />
            <Line label={f.timeline.label} value={values.timeline} />
            <Line label={f.message.label} value={values.message.length > 80 ? `${values.message.slice(0, 80).trimEnd()}…` : values.message} tall />
          </dl>
          {status === "success" && <Stamp label={form.sheet.received} className="job-stamp" />}
        </div>
      </aside>
    </div>
  );
}

/** One numbered drawing row of the brief. */
function Row({
  n,
  id,
  label,
  hint,
  error,
  group,
  children,
}: {
  n: number;
  id: string;
  label: string;
  hint?: string;
  error?: string;
  group?: boolean;
  children: ReactNode;
}) {
  const head = (
    <>
      <span className="text-neon">{String(n).padStart(2, "0")}</span> {label}
      {hint && <span className="text-muted"> · {hint}</span>}
    </>
  );
  const message = error && (
    <p id={`${id}-error`} className="t-small mt-2 text-[#ffb4a8]">
      {error}
    </p>
  );
  return group ? (
    <fieldset className="brief-row" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="t-mono float-left w-full text-ink">{head}</legend>
      <div className="clear-both flex flex-wrap gap-2.5 pt-4">{children}</div>
      {message}
    </fieldset>
  ) : (
    <div className="brief-row">
      <label htmlFor={id} className="t-mono text-ink">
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
