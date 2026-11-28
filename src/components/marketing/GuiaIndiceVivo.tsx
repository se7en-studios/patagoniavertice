"use client";

import { useEffect, useState } from "react";

interface GuiaIndiceVivoProps {
  secciones: { id: string; titulo: string }[];
}

export default function GuiaIndiceVivo({ secciones }: GuiaIndiceVivoProps) {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState(secciones[0]?.id ?? "");

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));

      let current = secciones[0]?.id ?? "";
      for (const s of secciones) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 180) {
          current = s.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [secciones]);

  if (secciones.length === 0) return null;

  return (
    <>
      {/* Barra superior fina de progreso de lectura */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#9A783C] transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Índice editorial */}
      <nav
        aria-label="Índice del informe"
        className="mb-10 rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-5"
      >
        <p className="font-body text-[9.5px] uppercase tracking-[0.26em] text-[#9A783C] mb-3">
          En este informe
        </p>
        <ol className="flex flex-wrap gap-2">
          {secciones.map((s) => {
            const active = s.id === activeId;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={`inline-block rounded-full px-3.5 py-1.5 font-body text-xs transition-colors ${
                    active
                      ? "bg-[#161513] text-[#F7F4EE]"
                      : "border border-[#161513]/15 bg-[#F7F4EE] text-[#4E4A43] hover:border-[#9A783C] hover:text-[#161513]"
                  }`}
                >
                  {s.titulo}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
