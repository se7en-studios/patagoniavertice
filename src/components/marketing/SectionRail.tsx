"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const STOPS = [
  { id: "sec-inicio", label: "Inicio" },
  { id: "sec-propuesta", label: "Propuesta" },
  { id: "sec-propiedades", label: "Cartera" },
  { id: "sec-zonas", label: "Río Negro" },
  { id: "sec-servicios", label: "Servicios" },
  { id: "sec-tasador", label: "Tasación" },
  { id: "sec-nosotros", label: "Dirección" },
  { id: "sec-faq", label: "Consultas" },
];

export default function SectionRail() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = STOPS.map((s) => document.getElementById(s.id));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = els.indexOf(e.target as HTMLElement);
            if (idx !== -1) setActive(idx);
          }
        }
      },
      { rootMargin: "-42% 0px -48% 0px" },
    );
    els.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const progressRatio =
    STOPS.length > 1 ? Math.max(0, active) / (STOPS.length - 1) : 0;

  return (
    <nav
      aria-label="Recorrido de la página"
      className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 2xl:block transition-opacity duration-700"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <div className="rounded-full bg-[#0A0F1A]/80 backdrop-blur-xl border border-dorado/20 px-2.5 py-4 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)]">
        <div className="mb-3 pb-2 border-b border-white/[0.08] text-center">
          <span className="block font-body text-[9px] font-medium text-champagne tracking-[0.16em]">
            0{active + 1}
          </span>
        </div>

        <ol className="relative grid gap-3.5 justify-items-center">
          <span
            aria-hidden="true"
            className="absolute bottom-1 left-1/2 -translate-x-1/2 top-1 w-px bg-white/15"
          />
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ scaleY: progressRatio }}
            transition={{ type: "spring", stiffness: 100, damping: 26 }}
            className="absolute bottom-1 left-1/2 -translate-x-1/2 top-1 w-px bg-champagne origin-top"
          />

          {STOPS.map((s, i) => {
            const isCurrent = i === active;
            const isPast = i < active;
            return (
              <li key={s.id} className="relative">
                <a
                  href={`#${s.id}`}
                  aria-label={s.label}
                  aria-current={isCurrent ? "location" : undefined}
                  className="group relative flex items-center"
                >
                  <span
                    aria-hidden="true"
                    className={`relative z-10 block size-2 rounded-full border transition-all duration-500 ${
                      isCurrent
                        ? "scale-125 border-champagne bg-champagne ring-4 ring-dorado/20"
                        : isPast
                          ? "border-dorado/70 bg-dorado/70"
                          : "border-white/30 bg-[#070A10] group-hover:border-champagne"
                    }`}
                  />
                  <span className="pointer-events-none absolute left-6 whitespace-nowrap rounded-full bg-[#0A0F1A]/95 text-[#F4EFE6] border border-dorado/30 px-3.5 py-1 font-body text-[9.5px] uppercase tracking-[0.2em] opacity-0 shadow-xl transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    {s.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
