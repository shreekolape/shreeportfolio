"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Development only: `?grid=1` highlights the columns, to check alignment. */
export function GridDebug() {
  const pathname = usePathname();
  useEffect(() => {
    const on = new URLSearchParams(window.location.search).get("grid") === "1";
    document.documentElement.toggleAttribute("data-grid", on);
  }, [pathname]);
  return null;
}
