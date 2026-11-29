"use client";

import { useRef } from "react";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";

/**
 * Superficie editorial con halo de luz bronce reactivo al puntero.
 * Actualiza variables CSS directamente en el DOM (0 re-renders en React)
 * y se desactiva automáticamente con prefers-reduced-motion.
 */
export function AuraSpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--sx", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--sy", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`group/aura relative overflow-hidden ${className}`}
    >
      {!reduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/aura:opacity-100"
          style={{
            background:
              "radial-gradient(380px circle at var(--sx, 50%) var(--sy, 50%), rgba(154,120,60,0.14), transparent 65%)",
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
