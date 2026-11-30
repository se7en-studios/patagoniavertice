"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}

// Cuenta de 0 a `value` una sola vez cuando entra en pantalla.
export function AnimatedNumber({
  value,
  duration = 1400,
  prefix = "",
  suffix = "",
}: AnimatedNumberProps) {
  const [count, setCount] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      setCount(value);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasRun.current) return;
        hasRun.current = true;
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          setCount(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, duration]);

  const finalLabel = `${prefix}${value.toLocaleString("es-AR")}${suffix}`;

  return (
    <span ref={ref}>
      {/* Valor final para lectores de pantalla; el conteo animado queda oculto */}
      <span className="sr-only">{finalLabel}</span>
      <span aria-hidden="true">
        {prefix}
        {count.toLocaleString("es-AR")}
        {suffix}
      </span>
    </span>
  );
}
