import { lab } from "@/content/lab";

/** The card after the last concept: a faint browser wireframe. Not a link. */
export function NextInLab({ sheet }: { sheet: string }) {
  const { title, text } = lab.index.next;
  return (
    <div className="sheet items-center gap-y-8 opacity-60">
      <div className="col-span-full lg:col-span-7">
        <svg aria-hidden="true" viewBox="0 0 800 450" className="block w-full border border-line bg-paper-deep">
          <g fill="none" stroke="var(--line-strong)">
            <rect x="120" y="70" width="560" height="310" rx="8" />
            <path d="M120 104H680" />
            <circle cx="142" cy="87" r="4" />
            <circle cx="158" cy="87" r="4" />
            <circle cx="174" cy="87" r="4" />
            <rect x="330" y="79" width="140" height="16" rx="8" />
            <rect x="148" y="132" width="250" height="110" />
            <path d="M148 132L398 242M398 132L148 242" strokeOpacity="0.5" />
            <path d="M428 146H652M428 170H620M428 194H560" />
            <rect x="428" y="216" width="96" height="26" rx="13" />
            <rect x="148" y="270" width="152" height="82" />
            <rect x="324" y="270" width="152" height="82" />
            <rect x="500" y="270" width="152" height="82" />
          </g>
        </svg>
      </div>
      <div className="col-span-full lg:col-span-4 lg:col-start-9">
        <p className="t-mono text-muted">{sheet}</p>
        <h2 className="t-h2 mt-5 font-display font-bold">{title}</h2>
        <p className="t-lead mt-5">{text}</p>
      </div>
    </div>
  );
}
