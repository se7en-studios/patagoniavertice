"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Hydration-safe variant of Framer Motion's `useReducedMotion`.
 *
 * Framer reads `matchMedia` synchronously on the first client render, so the
 * client tree can differ from the server HTML (React error #418) for visitors
 * with `prefers-reduced-motion: reduce`. This hook always returns `false`
 * during SSR and the first client render, and only reflects the real
 * preference after mount.
 */
export function useSafeReducedMotion(): boolean {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted ? Boolean(prefersReduced) : false;
}
