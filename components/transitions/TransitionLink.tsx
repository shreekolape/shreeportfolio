"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { usePageTransition } from "@/providers/TransitionProvider";

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * Internal link that plays the page transition. The route is prefetched as
 * the pointer arrives or focus lands, so it is ready behind the panel.
 * Modifier-clicks, new tabs, downloads and same-page links (a `#hash` on the
 * current route) fall through to Next's default behaviour.
 */
export function TransitionLink({ href, onNavigate, onPointerEnter, onFocus, ...props }: TransitionLinkProps) {
  const { pathname, navigate, prefetch } = usePageTransition();
  const targetPath = href.split(/[?#]/)[0] || "/";
  const elsewhere = targetPath !== pathname;

  return (
    <Link
      href={href}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (elsewhere) prefetch(href);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        if (elsewhere) prefetch(href);
      }}
      onNavigate={(e) => {
        onNavigate?.(e);
        if (!elsewhere) return;
        e.preventDefault();
        navigate(href);
      }}
      {...props}
    />
  );
}
