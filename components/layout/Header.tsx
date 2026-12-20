"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { lab } from "@/content/lab";
import { featuredProjects } from "@/content/projects";
import { site } from "@/content/site";
import { usePuneClock } from "@/hooks/usePuneClock";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/typography";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { usePageTransition } from "@/providers/TransitionProvider";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { CtaArrow } from "@/components/ui/CtaArrow";
import { SmartLink } from "@/components/ui/SmartLink";
import { Mark } from "@/components/brand/Mark";
import { Wordmark } from "@/components/brand/Wordmark";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The small superscript counts beside nav links, from the content. */
const COUNTS: Record<string, string> = {
  "/work": String(featuredProjects.length).padStart(2, "0"),
  "/lab": String(lab.demos.length).padStart(2, "0"),
};
/** The bar and the capsule carry Work, Lab and About; Contact is the "Let's talk" button. */
const BAR_NAV = site.nav.filter((n) => n.href !== "/contact");

/** The logo, linking home: the mark and the k.shree wordmark, in the bar's own colours. */
function Monogram({ onClick }: { onClick?: () => void }) {
  return (
    <TransitionLink href={site.home.href} onClick={onClick} aria-label={`${site.brand.name}, home`} className="header-mono">
      <Mark size={28} />
      <Wordmark size={20} decorative />
    </TransitionLink>
  );
}

/** "PUNE 16:23 IST", client-side only, with its width reserved so nothing shifts. */
function PuneTime({ className = "" }: { className?: string }) {
  const time = usePuneClock();
  return (
    <p className={`header-time t-mono ${className}`} suppressHydrationWarning>
      {site.header.timePlace} <time>{time ?? "--:--"}</time> {site.header.timeZone}
    </p>
  );
}

/**
 * The header. Desktop: an open bar at the top of the page (the logo, nav with
 * counts, Pune time, Let's talk); once you scroll past most of the first
 * screen it becomes a floating capsule that hides as you scroll down, comes
 * back as you scroll up, and turns to paper over ink bands. Below 1024px: a
 * slim bar and a Menu that opens a full-screen ink sheet.
 */
export function Header() {
  const { pathname } = usePageTransition();
  const [floating, setFloating] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [onInk, setOnInk] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const slimRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Any route change closes the menu.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  // Scroll: when to float, hide on the way down, show on the way up, and what the header sits over.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const hero = document.querySelector<HTMLElement>(".hero");
      const threshold = hero ? hero.offsetHeight * 0.8 : Math.min(320, window.innerHeight * 0.4);
      const nowFloating = y > threshold;
      setFloating(nowFloating);
      const focusInside = [capsuleRef.current, slimRef.current].some((el) => el?.contains(document.activeElement));
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120 && !focusInside);
        last = y;
      }
      // An ink band (or an ink page) under the header's vertical centre?
      const probe = 14 + 22;
      setOnInk(
        [...document.querySelectorAll<HTMLElement>('main :is([data-band="ink"], [data-page-theme="ink"]), footer[data-band="ink"]')].some((band) => {
          if (band.offsetParent === null) return false;
          const r = band.getBoundingClientRect();
          return r.top <= probe && r.bottom >= probe;
        }),
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // The capsule catches the light once as it appears.
  useEffect(() => {
    const el = capsuleRef.current;
    if (!el || !floating || prefersReducedMotion()) return;
    el.removeAttribute("data-glint");
    void el.offsetWidth;
    el.setAttribute("data-glint", "");
  }, [floating]);

  if (pathname.startsWith("/dev")) return null;
  const showFloating = floating && !hidden;

  return (
    <header>
      {/* Desktop, state A: the open bar at the top of the page. */}
      <div className="header-bar max-lg:hidden" aria-hidden={floating || undefined} inert={floating || undefined}>
        <div className="wrap sheet h-full items-center">
          <div className="col-span-3">
            <Monogram />
          </div>
          <nav aria-label="Main" className="col-span-6 justify-self-center">
            <NavLinks pathname={pathname} />
          </nav>
          <div className="col-span-3 flex items-center justify-end gap-6">
            <PuneTime />
            <TransitionLink href={site.header.cta.href} className="cta header-cta">
              <span className="cta-label">{site.header.cta.label}</span>
              <CtaArrow />
            </TransitionLink>
          </div>
        </div>
      </div>

      {/* Desktop, state B: the floating capsule. */}
      <div
        ref={capsuleRef}
        className="header-capsule max-lg:hidden"
        data-show={showFloating ? "" : undefined}
        data-on-ink={onInk ? "" : undefined}
        aria-hidden={!showFloating || undefined}
        inert={!showFloating || undefined}
      >
        <Monogram />
        <nav aria-label="Main">
          <NavLinks pathname={pathname} slider />
        </nav>
        <TransitionLink href={site.header.cta.href} className="cta header-cta">
          <span className="cta-label">{site.header.cta.label}</span>
          <CtaArrow />
        </TransitionLink>
      </div>

      {/* Below 1024px: a slim bar and the Menu. */}
      <div
        ref={slimRef}
        className="header-slim lg:hidden"
        data-hide={hidden && !menuOpen ? "" : undefined}
        data-solid={floating || menuOpen ? "" : undefined}
        data-on-ink={(onInk && floating) || menuOpen ? "" : undefined}
      >
        <div className="wrap flex h-full items-center justify-between">
          <Monogram onClick={closeMenu} />
          <button
            type="button"
            className="header-menu-button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? site.header.closeLabel : site.header.menuLabel}
          </button>
        </div>
      </div>
      {menuOpen && <MobileMenu pathname={pathname} onClose={closeMenu} />}
    </header>
  );
}

/** Work⁰⁴ Lab⁰³ About; in the capsule a paper pill slides behind the hovered (or current) link. */
function NavLinks({ pathname, slider }: { pathname: string; slider?: boolean }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState<CSSProperties | null>(null);

  const moveTo = useCallback((el: HTMLElement | null) => {
    const list = listRef.current;
    if (!slider || !list || !el) return setPill(null);
    const a = el.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    setPill({ width: a.width, transform: `translateX(${a.left - b.left}px)`, opacity: 1 });
  }, [slider]);

  const current = useCallback(() => {
    const el = listRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el) moveTo(el);
    else setPill((p) => (p ? { ...p, opacity: 0 } : null));
  }, [moveTo]);

  useEffect(() => {
    if (!slider) return;
    const id = requestAnimationFrame(current);
    return () => cancelAnimationFrame(id);
  }, [slider, pathname, current]);

  return (
    <ul ref={listRef} className="header-nav" onPointerLeave={slider ? current : undefined}>
      {slider && <li aria-hidden="true" className="header-pill" style={pill ?? { opacity: 0 }} />}
      {BAR_NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <TransitionLink
              href={item.href}
             
              aria-current={active ? "page" : undefined}
              className="header-link"
              onPointerEnter={slider ? (e) => moveTo(e.currentTarget) : undefined}
              onFocus={slider ? (e) => moveTo(e.currentTarget) : undefined}
            >
              {item.label}
              {COUNTS[item.href] && <sup className="header-count">{COUNTS[item.href]}</sup>}
            </TransitionLink>
          </li>
        );
      })}
    </ul>
  );
}

/** Full-screen ink sheet (below 1024px) that cuts in from the top, links in large Unbounded. */
function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const { footer, contact } = site;

  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const opener = document.querySelector<HTMLElement>(".header-menu-button");
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    panel.querySelector<HTMLElement>("a")?.focus();
    const reduced = prefersReducedMotion();
    const tl = reduced
      ? null
      : gsap
          .timeline()
          .fromTo(panel, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power3.inOut", clearProps: "clipPath" }, 0)
          .fromTo(panel.querySelector(".menu-edge"), { top: "0%", opacity: 1 }, { top: "100%", duration: 0.7, ease: "power3.inOut" }, 0)
          .set(panel.querySelector(".menu-edge"), { opacity: 0 })
          .from(panel.querySelectorAll("[data-menu-line]"), { yPercent: 105, duration: 0.8, ease: "power3.out", stagger: 0.07 }, 0.3);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      // Keep focus inside the menu (the Menu/Close button counts as inside).
      const items = [opener, ...panel.querySelectorAll<HTMLElement>("a, button")].filter(Boolean) as HTMLElement[];
      const first = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      tl?.kill();
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
      opener?.focus?.();
    };
  }, [lenis, onClose]);

  return (
    <div ref={ref} id="mobile-menu" role="dialog" aria-modal="true" aria-label={site.header.menuLabel} data-band="ink" className="mobile-menu lg:hidden">
      <span aria-hidden="true" className="menu-edge" />
      <nav aria-label="Main" className="wrap flex flex-1 flex-col justify-center">
        <ul className="grid gap-3">
          {site.nav.map((item) => (
            <li key={item.href} className="line-mask">
              <TransitionLink
                href={item.href}
                onClick={onClose}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                data-menu-line=""
                className="menu-link wm-lines-ink"
              >
                <span data-wm="">{item.label}</span>
                {COUNTS[item.href] && <sup className="header-count">{COUNTS[item.href]}</sup>}
              </TransitionLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="wrap grid gap-3 pb-8 t-mono text-muted">
        <PuneTime className="!text-left" />
        <div className="flex items-center gap-1">
          <SmartLink href={`mailto:${contact.email}`} className="menu-small">
            {footer.emailLinkLabel}
          </SmartLink>
          <CopyEmailButton email={contact.email} ariaLabel={footer.copyEmailAriaLabel} copiedLabel={footer.copiedLabel} />
        </div>
        <p className="flex flex-wrap items-center gap-x-3">
          {contact.socials.map((s, i) => (
            <span key={s.label} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden="true">·</span>}
              <SmartLink href={s.href} className="menu-small">
                {s.label}
              </SmartLink>
            </span>
          ))}
        </p>
        <TransitionLink href={site.header.cta.href} onClick={onClose} className="cta menu-cta">
          <span className="cta-label">{site.header.cta.label}</span>
          <CtaArrow />
        </TransitionLink>
      </div>
    </div>
  );
}
