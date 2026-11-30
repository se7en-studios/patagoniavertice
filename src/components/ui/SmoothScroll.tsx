"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type Lenis from "lenis";

const LenisContext = createContext<Lenis | null>(null);

/**
 * Instancia de Lenis o `null` mientras no está cargada, en touch o con
 * reduced motion. Quien la use debe tener un fallback nativo
 * (`window.scrollTo({ behavior: "smooth" })`).
 */
export function useSmoothScroll(): Lenis | null {
  return useContext(LenisContext);
}

/**
 * Smooth scroll cinematográfico con Lenis, cargado bajo demanda:
 * - Sólo con puntero fino (mouse/trackpad). En touch Lenis no suaviza
 *   (`syncTouch: false`), así que en celulares no se descarga.
 * - Se inicializa cuando el navegador queda libre, fuera del camino crítico
 *   del primer pintado.
 * - Respeta prefers-reduced-motion.
 */
export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    let instance: Lenis | null = null;
    let rafId = 0;
    let cancelled = false;

    const start = () => {
      void import("lenis").then(({ default: LenisCtor }) => {
        if (cancelled) return;
        instance = new LenisCtor({
          lerp: 0.09,
          wheelMultiplier: 0.92,
          smoothWheel: true,
          syncTouch: false,
        });
        const loop = (time: number) => {
          instance?.raf(time);
          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
        setLenis(instance);
      });
    };

    const w = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = w.requestIdleCallback
      ? w.requestIdleCallback(start, { timeout: 2500 })
      : window.setTimeout(start, 1200);

    return () => {
      cancelled = true;
      if (w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      cancelAnimationFrame(rafId);
      instance?.destroy();
      setLenis(null);
    };
  }, []);

  return (
    <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
  );
}
