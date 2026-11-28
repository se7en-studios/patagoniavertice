"use client";

import { useEffect, useState } from "react";
import { m} from "framer-motion";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";

const SESSION_KEY = "altum_intro_seen";
const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;

type CurtainPhase = "idle" | "drawing" | "parting" | "done";

/**
 * Ultra-minimalist 1.15s architectural shutter entrance overlay.
 * Plays strictly once per session, skips completely for prefers-reduced-motion,
 * and unmounts cleanly once parted so it never obstructs pointer interaction.
 */
export function ArchitecturalIntroCurtain() {
  const prefersReducedMotion = useSafeReducedMotion();
  const [phase, setPhase] = useState<CurtainPhase>("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || mediaReduced) {
      setPhase("done");
      return;
    }

    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) {
        setPhase("done");
        return;
      }
    } catch {
      // Storage unavailable (e.g., strict private browsing); proceed gracefully once.
    }

    setPhase("drawing");

    // 0.00s -> 0.48s: hairline draws left-to-right with ALTUM SCI signature
    // 0.48s -> 1.15s: obsidian shutters part vertically (0.67s weighted glide)
    const partTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage write restrictions
      }
      setPhase("parting");
    }, 480);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 1150);

    return () => {
      window.clearTimeout(partTimer);
      window.clearTimeout(doneTimer);
    };
  }, [prefersReducedMotion]);

  if (phase === "idle" || phase === "done") {
    return null;
  }

  const isParting = phase === "parting";

  return (
    <div
      role="presentation"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] overflow-hidden select-none ${
        isParting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Top alabaster architectural shutter */}
      <m.div
        initial={{ y: "0%" }}
        animate={{ y: isParting ? "-100%" : "0%" }}
        transition={{ duration: 0.67, ease: CURTAIN_EASE }}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#F7F4EE] border-b border-[#9A783C]/20 will-change-transform"
      />

      {/* Bottom alabaster architectural shutter */}
      <m.div
        initial={{ y: "0%" }}
        animate={{ y: isParting ? "100%" : "0%" }}
        transition={{ duration: 0.67, ease: CURTAIN_EASE }}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#F7F4EE] border-t border-[#9A783C]/20 will-change-transform"
      />

      {/* Center antique bronze hairline + subtle brand signature */}
      <m.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isParting ? 0 : 1 }}
        transition={{ duration: 0.22, ease: CURTAIN_EASE }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center"
      >
        <m.span
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: isParting ? 0 : 1, y: isParting ? -4 : 0 }}
          transition={{ duration: 0.36, ease: CURTAIN_EASE }}
          className="mb-3 font-body text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.38em] text-[#9A783C] will-change-transform"
        >
          ALTUM SCI · RÍO NEGRO
        </m.span>

        <div className="relative h-px w-full overflow-hidden">
          <m.div
            initial={{ scaleX: 0, opacity: 0.4 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.44, ease: CURTAIN_EASE }}
            style={{ transformOrigin: "left center" }}
            className="h-full w-full bg-gradient-to-r from-[#9A783C]/20 via-[#9A783C] to-[#9A783C]/30 will-change-transform"
          />
        </div>
      </m.div>
    </div>
  );
}

export default ArchitecturalIntroCurtain;
