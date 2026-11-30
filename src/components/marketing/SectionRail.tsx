"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";

const STOPS = [
  { id: "sec-inicio", label: "Inicio" },
  { id: "sec-caminos", label: "Qué hacemos" },
  { id: "sec-propuesta", label: "Propuesta" },
  { id: "sec-propiedades", label: "Cartera" },
  { id: "sec-zonas", label: "Río Negro" },
  { id: "sec-nosotros", label: "Dirección" },
  { id: "sec-hoja-ruta", label: "Método" },
  { id: "sec-tasador", label: "Tasación" },
  { id: "sec-faq", label: "FAQ" },
  { id: "sec-cierre", label: "Consulta" },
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
      <div className="rounded-full bg-[#FCFBF8]/90 backdrop-blur-xl border border-[#161513]/[0.1] px-2.5 py-4 shadow-[0_18px_40px_-18px_rgba(22,21,19,0.18)]">
        <div className="mb-3 pb-2 border-b border-[#161513]/[0.08] text-center">
          <span className="block font-body text-[9px] font-medium text-[#7D5E29] tracking-[0.16em]">
            0{active + 1}
          </span>
        </div>

        <ol className="relative grid gap-3.5 justify-items-center">
          <span
            aria-hidden="true"
            className="absolute bottom-1 left-1/2 -translate-x-1/2 top-1 w-px bg-[#161513]/[0.12]"
          />
          <m.span
            aria-hidden="true"
            initial={false}
            animate={{ scaleY: progressRatio }}
            transition={{ type: "spring", stiffness: 100, damping: 26 }}
            className="absolute bottom-1 left-1/2 -translate-x-1/2 top-1 w-px bg-[#9A783C] origin-top"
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
                        ? "scale-125 border-[#9A783C] bg-[#9A783C] ring-4 ring-[#9A783C]/15"
                        : isPast
                          ? "border-[#9A783C]/70 bg-[#9A783C]/70"
                          : "border-[#161513]/25 bg-[#FCFBF8] group-hover:border-[#9A783C]"
                    }`}
                  />
                  <span className="pointer-events-none absolute left-6 whitespace-nowrap rounded-full bg-[#161513]/95 text-[#F7F4EE] border border-[#9A783C]/30 px-3.5 py-1 font-body text-[9.5px] uppercase tracking-[0.2em] opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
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
