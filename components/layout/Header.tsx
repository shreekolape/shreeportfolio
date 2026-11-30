"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { AssembleText } from "@/components/type/AssembleText";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { usePageTransition } from "@/providers/TransitionProvider";
import { Chip } from "@/components/ui/Chip";
import { LocationPill } from "./LocationPill";
import { SoundToggle } from "./SoundToggle";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const index = (i: number) => String(i + 1).padStart(2, "0");

export function Header() {
  const { pathname } = usePageTransition();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // After scrolling, the bar gets a deep-paper background and a hairline.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Any route change closes the menu.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  if (pathname.startsWith("/dev")) return null;

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 h-[var(--header-h)] border-b transition-[background-color,border-color] duration-300",
        scrolled ? "border-line bg-paper-deep/95" : "border-transparent bg-transparent",
      ].join(" ")}
    >
      <div className="wrap sheet h-full items-center">
        <TransitionLink
          href={site.home.href}
          data-sound=""
          className="col-span-2 flex min-h-11 items-center self-center justify-self-start whitespace-nowrap font-display text-base font-bold tracking-tight text-ink"
        >
          {site.name}
        </TransitionLink>
        <LocationPill className="col-span-4 justify-self-start max-lg:hidden" />

        <div className="col-span-6 hidden items-center gap-6 justify-self-end md:flex">
          <nav aria-label="Main">
            <ol className="flex items-center gap-6">
              {site.nav.map((item, i) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <TransitionLink
                      href={item.href}
                      data-sound=""
                      aria-current={active ? "page" : undefined}
                      className={[
                        "group relative flex min-h-11 items-center gap-2 text-sm font-medium transition-colors",
                        active ? "text-ink" : "text-muted hover:text-ink",
                      ].join(" ")}
                    >
                      <span aria-hidden="true" className={`t-mono ${active ? "text-neon" : "text-muted"}`}>
                        {index(i)}
                      </span>
                      {item.label}
                      {/* The neon underline draws in from the left (stays drawn on the current page). */}
                      <span
                        aria-hidden="true"
                        className={[
                          "absolute inset-x-0 bottom-2 h-px origin-left bg-neon transition-transform duration-300 ease-[var(--ease-out)]",
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100",
                        ].join(" ")}
                      />
                    </TransitionLink>
                  </li>
                );
              })}
            </ol>
          </nav>
          <SoundToggle />
        </div>

        <div className="col-span-2 justify-self-end md:hidden">
          <Chip
            variant="status"
            onClick={() => setMenuOpen(true)}
            label={site.header.menuLabel}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          />
        </div>
      </div>

      {menuOpen && <MobileMenu pathname={pathname} onClose={closeMenu} />}
    </header>
  );
}

/** Full-screen menu (below 768px): giant Syne links that assemble in. */
function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const opener = document.activeElement as HTMLElement | null;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    panel.querySelector<HTMLElement>("a")?.focus();
    // Explicit start and end: a re-run (React dev double effects) must never read a half-clipped state as the end.
    const reveal = prefersReducedMotion()
      ? null
      : gsap.fromTo(
          panel,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power3.inOut", clearProps: "clipPath" },
        );

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      // Keep focus inside the dialog.
      const items = [...panel.querySelectorAll<HTMLElement>("a, button")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      reveal?.kill();
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      opener?.focus?.();
    };
  }, [lenis, onClose]);

  return (
    <div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={site.header.menuLabel}
      className="fixed inset-0 z-[60] flex flex-col bg-paper-deep px-[var(--pad)] pb-8 md:hidden"
    >
      <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between">
        <TransitionLink href={site.home.href} onClick={onClose} className="flex min-h-11 items-center font-display text-base font-bold tracking-tight text-ink">
          {site.name}
        </TransitionLink>
        <Chip variant="status" onClick={onClose} label={site.header.closeLabel} />
      </div>

      <nav aria-label="Main" className="flex flex-1 flex-col justify-center">
        <ol className="grid gap-4">
          {site.nav.map((item, i) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href} className="border-t border-line pt-4">
                <TransitionLink
                  href={item.href}
                  data-sound=""
                  onClick={onClose}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className="flex items-baseline gap-4"
                >
                  <span aria-hidden="true" className={`t-mono ${active ? "text-neon" : "text-muted"}`}>
                    {index(i)}
                  </span>
                  <AssembleText text={item.label} delay={0.1 + i * 0.06} className="t-display font-display font-bold uppercase text-ink" />
                </TransitionLink>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <LocationPill />
        <SoundToggle />
      </div>
    </div>
  );
}
