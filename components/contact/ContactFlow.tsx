"use client";

import { useRef, useState } from "react";
import { contact } from "@/content/contact";
import type { FitAnswers, Want } from "@/content/fit";
import { CallRequest } from "@/components/contact/CallRequest";
import { FitFinder } from "@/components/contact/FitFinder";

/**
 * The fit finder and the call request, sharing what they need: the finder's
 * answers go along with the request, and "Continue to a quick call request"
 * pre-selects the chips that suit the business. If the visitor has already
 * picked chips themselves, the suggestions are added to theirs, not swapped in.
 */
export function ContactFlow({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [answers, setAnswers] = useState<FitAnswers | null>(null);
  const [wants, setWants] = useState<Want[]>([]);
  const picked = useRef(false);

  const suggest = (preselect: readonly Want[]) =>
    setWants((current) => (picked.current ? [...new Set([...current, ...preselect])] : [...preselect]));

  return (
    <>
      <div className="col-span-full lg:col-span-8">
        <FitFinder onChange={setAnswers} onContinue={suggest} />
      </div>
      <section id="call" tabIndex={-1} aria-labelledby="call-heading" className="call col-span-full outline-none lg:col-span-8">
        <h2 id="call-heading" data-call-focus tabIndex={-1} className="call-heading outline-none">
          {contact.call.heading}
        </h2>
        <p className="contact-line">{contact.call.line}</p>
        <CallRequest
          turnstileSiteKey={turnstileSiteKey}
          fit={answers}
          wants={wants}
          onWantsChange={(next) => {
            picked.current = true;
            setWants(next);
          }}
        />
      </section>
    </>
  );
}
