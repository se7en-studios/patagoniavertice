"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface RioNegroEnclave {
  readonly code: string;
  readonly name: string;
  readonly shortName: string;
  readonly coords: string;
  readonly shortCoords: string;
  readonly xPercent: number;
  readonly yPercent: number;
  readonly scrubAt: number;
}

export const RIO_NEGRO_ENCLAVES: readonly RioNegroEnclave[] = [
  {
    code: "01",
    name: "CIPOLLETTI",
    shortName: "CIPOLLETTI",
    coords: "38°56'S · 67°59'W",
    shortCoords: "38°56'S",
    xPercent: 12.5,
    yPercent: 44,
    scrubAt: 0.12,
  },
  {
    code: "02",
    name: "GENERAL ROCA",
    shortName: "GRAL. ROCA",
    coords: "39°01'S · 67°34'W",
    shortCoords: "39°01'S",
    xPercent: 37.5,
    yPercent: 50,
    scrubAt: 0.37,
  },
  {
    code: "03",
    name: "CATRIEL",
    shortName: "CATRIEL",
    coords: "37°52'S · 67°47'W",
    shortCoords: "37°52'S",
    xPercent: 62.5,
    yPercent: 38,
    scrubAt: 0.62,
  },
  {
    code: "04",
    name: "BARILOCHE",
    shortName: "BARILOCHE",
    coords: "41°08'S · 71°18'W",
    shortCoords: "41°08'S",
    xPercent: 87.5,
    yPercent: 18,
    scrubAt: 0.86,
  },
] as const;

/**
 * C1-continuous Patagonian elevation profile across Provincia de Río Negro
 * passing precisely through (125,44) -> (375,50) -> (625,38) -> (875,18).
 */
const ELEVATION_ROUTE_PATH =
  "M 0 54 C 48 54, 78 44, 125 44 C 205 44, 295 50, 375 50 C 455 50, 540 38, 625 38 C 715 38, 790 18, 875 18 C 925 18, 960 15, 1000 15";

const ELEVATION_FILL_PATH = `${ELEVATION_ROUTE_PATH} L 1000 100 L 0 100 Z`;

const RING_RADIUS = 9.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export interface RioNegroBlueprintRouteProps {
  /** Optional active enclave index (0..3) to highlight in sync with external state. */
  activeIndex?: number;
  className?: string;
}

/**
 * Minimalist luxury architectural SVG route & elevation schematic exclusively
 * for Provincia de Río Negro (Cipolletti → General Roca → Catriel → Bariloche).
 * Scrubbed left-to-right via GSAP ScrollTrigger strokeDashoffset.
 */
export function RioNegroBlueprintRoute({
  activeIndex,
  className = "",
}: RioNegroBlueprintRouteProps) {
  const uid = useId().replace(/:/g, "");
  const strokeGradId = `rn-stroke-${uid}`;
  const fillGradId = `rn-fill-${uid}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const routePathRef = useRef<SVGPathElement>(null);
  const fillPathRef = useRef<SVGPathElement>(null);
  const ringRefs = useRef<(SVGCircleElement | null)[]>([]);
  const diamondRefs = useRef<(SVGPathElement | null)[]>([]);
  const dropRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    const containerEl = containerRef.current;
    const routePathEl = routePathRef.current;
    if (!containerEl || !routePathEl) return;

    gsap.registerPlugin(ScrollTrigger);

    const totalLength = routePathEl.getTotalLength();

    const ctx = gsap.context(() => {
      gsap.set(routePathEl, {
        strokeDasharray: totalLength,
        strokeDashoffset: totalLength,
      });

      if (fillPathRef.current) {
        gsap.set(fillPathRef.current, { opacity: 0 });
      }

      ringRefs.current.forEach((ringEl) => {
        if (!ringEl) return;
        gsap.set(ringEl, {
          strokeDasharray: RING_CIRCUMFERENCE,
          strokeDashoffset: RING_CIRCUMFERENCE,
        });
      });

      diamondRefs.current.forEach((diamondEl) => {
        if (!diamondEl) return;
        gsap.set(diamondEl, {
          opacity: 0.22,
          scale: 0.65,
          transformOrigin: "12px 12px",
        });
      });

      dropRefs.current.forEach((dropEl) => {
        if (!dropEl) return;
        gsap.set(dropEl, {
          scaleY: 0,
          opacity: 0,
          transformOrigin: "top center",
        });
      });

      labelRefs.current.forEach((labelEl) => {
        if (!labelEl) return;
        gsap.set(labelEl, {
          opacity: 0.36,
          y: 4,
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerEl,
          start: "top 88%",
          end: "top 28%",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        routePathEl,
        {
          strokeDashoffset: 0,
          duration: 1,
          ease: "none",
        },
        0,
      );

      if (fillPathRef.current) {
        tl.to(
          fillPathRef.current,
          {
            opacity: 1,
            duration: 0.85,
            ease: "power1.out",
          },
          0.08,
        );
      }

      RIO_NEGRO_ENCLAVES.forEach((enclave, idx) => {
        const ringEl = ringRefs.current[idx];
        const diamondEl = diamondRefs.current[idx];
        const dropEl = dropRefs.current[idx];
        const labelEl = labelRefs.current[idx];

        if (ringEl) {
          tl.to(
            ringEl,
            {
              strokeDashoffset: 0,
              duration: 0.16,
              ease: "power2.out",
            },
            Math.max(0, enclave.scrubAt - 0.03),
          );
        }

        if (diamondEl) {
          tl.to(
            diamondEl,
            {
              opacity: 1,
              scale: 1,
              duration: 0.14,
              ease: "power2.out",
            },
            Math.max(0, enclave.scrubAt - 0.01),
          );
        }

        if (dropEl) {
          tl.to(
            dropEl,
            {
              scaleY: 1,
              opacity: 1,
              duration: 0.14,
              ease: "power2.out",
            },
            enclave.scrubAt,
          );
        }

        if (labelEl) {
          tl.to(
            labelEl,
            {
              opacity: 1,
              y: 0,
              duration: 0.16,
              ease: "power2.out",
            },
            enclave.scrubAt,
          );
        }
      });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const hasActive =
    typeof activeIndex === "number" &&
    activeIndex >= 0 &&
    activeIndex < RIO_NEGRO_ENCLAVES.length;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Ruta territorial y perfil de elevación de la Provincia de Río Negro: Cipolletti, General Roca, Catriel y Bariloche"
      className={`relative w-full h-24 sm:h-28 overflow-hidden rounded-2xl border border-[#DFC27D]/15 bg-[#080C14]/90 backdrop-blur-sm select-none ${className}`}
    >
      {/* Subtle architectural corner telemetry */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:flex items-center gap-1.5 absolute top-2 left-3.5 z-10 font-mono text-[8.5px] tracking-[0.26em] uppercase text-[#DFC27D]/45"
      >
        <span className="text-[#DFC27D]/70">✦</span>
        <span>Provincia de Río Negro</span>
      </div>

      {/* Subtle architectural horizontal datum line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[60%] h-px bg-gradient-to-r from-transparent via-[#DFC27D]/12 to-transparent"
      />

      {/* Organic Patagonian elevation curve (SVG vector layer) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id={strokeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C9A85C" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#DFC27D" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F0DCAA" stopOpacity="1" />
          </linearGradient>
          <linearGradient id={fillGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DFC27D" stopOpacity="0.11" />
            <stop offset="68%" stopColor="#DFC27D" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#DFC27D" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle topographic fill beneath the elevation contour */}
        <path
          ref={fillPathRef}
          d={ELEVATION_FILL_PATH}
          fill={`url(#${fillGradId})`}
        />

        {/* Unlit architectural blueprint track */}
        <path
          d={ELEVATION_ROUTE_PATH}
          fill="none"
          stroke="rgba(223, 194, 125, 0.14)"
          strokeWidth="1"
        />

        {/* Scrubbed razor-thin champagne elevation path */}
        <path
          ref={routePathRef}
          d={ELEVATION_ROUTE_PATH}
          fill="none"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>

      {/* Precision non-distorted waypoint rings, plumb hairlines & diamond nodes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {RIO_NEGRO_ENCLAVES.map((enclave, idx) => {
          const isActive = hasActive && activeIndex === idx;

          return (
            <div
              key={enclave.code}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${enclave.xPercent}%`,
                top: `${enclave.yPercent}%`,
              }}
            >
              {/* Vertical plumb hairline linking elevation node to coordinate legend */}
              <span
                ref={(el) => {
                  dropRefs.current[idx] = el;
                }}
                className={`absolute left-1/2 top-3 -translate-x-1/2 w-px transition-colors duration-500 ${
                  isActive
                    ? "h-7 sm:h-8 bg-gradient-to-b from-[#DFC27D]/70 to-transparent"
                    : "h-5 sm:h-6 bg-gradient-to-b from-[#DFC27D]/28 to-transparent"
                }`}
              />

              {/* Geometric golden waypoint ring & crisp diamond star (zero pulsing) */}
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                className="block overflow-visible"
              >
                {/* Faint static outer blueprint ring */}
                <circle
                  cx="12"
                  cy="12"
                  r={RING_RADIUS}
                  fill="#080C14"
                  fillOpacity="0.88"
                  stroke="rgba(223, 194, 125, 0.18)"
                  strokeWidth="0.75"
                />

                {/* Active outer architectural halo (static transition, never pulsing) */}
                <circle
                  cx="12"
                  cy="12"
                  r="11.5"
                  fill="none"
                  stroke="#DFC27D"
                  strokeWidth="0.75"
                  className={`transition-opacity duration-500 ${
                    isActive ? "opacity-80" : "opacity-0"
                  }`}
                />

                {/* Scrubbed champagne waypoint ring */}
                <circle
                  ref={(el) => {
                    ringRefs.current[idx] = el;
                  }}
                  cx="12"
                  cy="12"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#DFC27D"
                  strokeWidth={isActive ? "1.35" : "1"}
                  transform="rotate(-90 12 12)"
                />

                {/* Crisp architectural diamond star (✦) */}
                <path
                  ref={(el) => {
                    diamondRefs.current[idx] = el;
                  }}
                  d="M12 7.8 L13.05 10.95 L16.2 12 L13.05 13.05 L12 16.2 L10.95 13.05 L7.8 12 L10.95 10.95 Z"
                  fill={isActive ? "#F4EFE6" : "#DFC27D"}
                  className="transition-colors duration-500"
                />
              </svg>
            </div>
          );
        })}
      </div>

      {/* Bottom 4-enclave architectural legend aligned precisely to waypoint columns */}
      <div className="relative z-10 h-full grid grid-cols-4 items-end pb-2 sm:pb-2.5 px-1 sm:px-2">
        {RIO_NEGRO_ENCLAVES.map((enclave, idx) => {
          const isActive = hasActive && activeIndex === idx;
          const isMutedByActive = hasActive && activeIndex !== idx;

          return (
            <div
              key={enclave.code}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              aria-current={isActive ? "location" : undefined}
              className="flex flex-col items-center text-center min-w-0 px-0.5"
            >
              <div
                className={`flex items-center justify-center gap-1 leading-none transition-colors duration-500 ${
                  isActive
                    ? "text-[#DFC27D]"
                    : isMutedByActive
                      ? "text-[#F4EFE6]/55"
                      : "text-[#F4EFE6]/90"
                }`}
              >
                <span className="font-mono text-[8.5px] sm:text-[9.5px] text-[#DFC27D]/85 tracking-[0.08em]">
                  {enclave.code}
                </span>
                <span className="font-display text-[9px] sm:text-[10.5px] md:text-[11px] font-light tracking-[0.12em] sm:tracking-[0.16em] uppercase truncate">
                  <span className="sm:hidden">{enclave.shortName}</span>
                  <span className="hidden sm:inline">{enclave.name}</span>
                </span>
              </div>

              <span
                className={`mt-1 font-mono text-[8px] sm:text-[9px] tracking-[0.06em] leading-none transition-colors duration-500 ${
                  isActive
                    ? "text-[#F4EFE6]/85"
                    : isMutedByActive
                      ? "text-[#F4EFE6]/32"
                      : "text-[#F4EFE6]/50"
                }`}
              >
                <span className="sm:hidden">{enclave.shortCoords}</span>
                <span className="hidden sm:inline">{enclave.coords}</span>
              </span>

              {/* Architectural active index underline */}
              <span
                aria-hidden="true"
                className={`mt-1 block h-px transition-all duration-500 ${
                  isActive
                    ? "w-7 sm:w-9 bg-[#DFC27D] opacity-100"
                    : "w-3 bg-[#DFC27D]/25 opacity-0"
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RioNegroBlueprintRoute;
