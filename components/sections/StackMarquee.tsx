import { home } from "@/content/home";
import { stackStrip } from "@/content/skills";
import { GhostWord } from "@/components/type/GhostWord";

/**
 * Infinite CSS marquee in mono between two hairlines (list rendered twice,
 * track slides -50%). Pauses on hover. Under reduced motion it stops and
 * wraps as a static list.
 */
export function StackMarquee() {
  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className={[
        "flex shrink-0 items-center gap-x-10 pr-10 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3 motion-reduce:pr-0",
        hidden ? "motion-reduce:hidden" : "",
      ].join(" ")}
    >
      {stackStrip.map((item) => (
        <li key={item} className="t-mono whitespace-nowrap text-ink">
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Stack" className="relative flex min-h-[26vw] flex-col justify-center overflow-hidden py-16 sm:py-24">
      <GhostWord text={home.ghost.tools} em={5.64} className="top-1/2 -translate-y-1/2" />
      <div className="marquee relative overflow-hidden border-y border-line py-6">
        <div className="marquee-track flex w-max motion-reduce:w-full motion-reduce:animate-none motion-reduce:justify-center">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
