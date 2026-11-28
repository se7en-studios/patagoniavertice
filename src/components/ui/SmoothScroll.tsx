"use client";

import { ReactLenis } from "lenis/react";

/**
 * Smooth scroll cinematográfico con Lenis calibrado para sensación fluida y ponderada.
 */
export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        wheelMultiplier: 0.92,
        smoothWheel: true,
        syncTouch: false,
      }}
    >
      {children}
    </ReactLenis>
  );
}
