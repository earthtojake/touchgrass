"use client";

// hooks/useIsMobile.ts
import { useState, useEffect } from "react";

export function useIsMobile(breakpoint = 768) {
  // Default ‘false’ avoids hydration mismatch; we'll update after mount
  const [isMobile, setIsMobile] = useState(false);

  const isIphone = navigator.userAgent.includes("iPhone");

  useEffect(() => {
    const mql = window.matchMedia(`(max-width:${breakpoint}px)`);
    // Initial check
    setIsMobile(mql.matches);

    // React to future resizes
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener?.("change", handler);

    return () => {
      mql.removeEventListener?.("change", handler);
    };
  }, [breakpoint]);

  return isMobile || isIphone;
}
