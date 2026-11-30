"use client";

import { useState } from "react";
import Image from "next/image";
import { m, AnimatePresence } from "framer-motion";
import { faqs } from "@/components/seo/faqData";
import type { FaqLandingItem } from "@/lib/site-config-types";
import { LUX_EASE } from "@/lib/animation-config";
import { SplitLineReveal } from "@/components/ui/LuxuryMotion";
import { Search, X } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";

const categorias = [
  "Todas",
  "Adquisición",
  "Tasaciones",
  "Gestión Patrimonial",
  "Marco Legal",
] as const;

export default function FAQ({ faqsCustom }: { faqsCustom?: FaqLandingItem[] }) {
  const [categoriaActiva, setCategoriaActiva] =
    useState<(typeof categorias)[number]>("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const cleanCustom = (faqsCustom ?? []).filter((f) => {
    const text = `${f.pregunta} ${f.respuesta}`.toLowerCase();
    return (
      !text.includes("neuqu") &&
      !text.includes("menuco") &&
      !text.includes("usd") &&
      !text.includes("precio")
    );
  });

  const baseFaqs =
    cleanCustom.length > 0
      ? cleanCustom.map((f) => ({
          categoria: f.categoria || "Adquisición",
          pregunta: f.pregunta,
          respuesta: f.respuesta,
        }))
      : faqs;

  const filtradas = baseFaqs.filter((faq) => {
    const matchCat =
      categoriaActiva === "Todas" || faq.categoria === categoriaActiva;
    const matchText =
      busqueda.trim() === "" ||
      faq.pregunta.toLowerCase().includes(busqueda.toLowerCase()) ||
      faq.respuesta.toLowerCase().includes(busqueda.toLowerCase());
    return matchCat && matchText;
  });

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

  return (
    <section
      className="py-14 lg:py-28 bg-[#F7F4EE] relative overflow-clip text-[#161513] border-t border-[#161513]/[0.08]"
      aria-labelledby="faq-heading"
      id="sec-faq"
    >
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-16">
          {/* Izquierda: Cabecera & Contacto (en móvil, el contacto pasa al final) */}
          <div className="contents lg:block lg:col-span-5 lg:sticky lg:top-32 lg:self-start lg:space-y-6">
            <div className="order-1 space-y-3 lg:space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#9A783C]" />
                <span className="lux-eyebrow text-[10px] text-[#7D5E29]">
                  Preguntas frecuentes
                </span>
              </div>

              <h2
                id="faq-heading"
                className="lux-display text-[#161513]"
                style={{ fontSize: "clamp(2.1rem, 4.2vw, 3.6rem)" }}
              >
                <SplitLineReveal>
                  Consultas{" "}
                  <em className="rd-serif text-[#9A783C]">habituales</em>
                </SplitLineReveal>
              </h2>

              <p className="hidden sm:block font-body text-[#4E4A43] text-sm lg:text-base leading-relaxed font-normal">
                Confidencialidad, compras a distancia, tasaciones oficiales y
                marco legal en la Provincia de Río Negro.
              </p>

              {/* Buscador compacto */}
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9A783C] pointer-events-none"
                />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => {
                    setBusqueda(e.target.value);
                    setOpenIndex(null);
                  }}
                  aria-label="Buscar en las preguntas frecuentes"
                  placeholder="Buscar: tasación, escritura…"
                  className="w-full h-12 rounded-full bg-[#FCFBF8] border border-[#161513]/[0.14] pl-11 pr-12 text-base sm:text-sm font-body text-[#161513] placeholder:text-[#5E584F] focus:outline-none focus:border-[#9A783C] transition-colors [&::-webkit-search-cancel-button]:hidden"
                />
                {busqueda && (
                  <button
                    type="button"
                    onClick={() => setBusqueda("")}
                    aria-label="Borrar búsqueda"
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full text-[#5E584F] hover:text-[#161513]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="order-3 pt-2 lg:pt-2">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Hola Estela (ALTUM SCI), tengo una consulta privada sobre operaciones en Río Negro.",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 p-4 rounded-2xl lux-light-surface lux-light-surface-hover"
              >
                <div className="relative w-12 h-12 rounded-full overflow-hidden ring-1 ring-[#9A783C]/65 shrink-0">
                  <Image
                    src="/estela-avatar.jpg"
                    alt="Estela Mari Rojas"
                    fill
                    sizes="48px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block font-display text-[1.1rem] sm:text-base text-[#161513] group-hover:text-[#7D5E29] transition-colors">
                    ¿Tiene una consulta puntual?
                  </span>
                  <span className="block font-body text-[10.5px] sm:text-[10px] font-medium uppercase tracking-[0.18em] text-[#7D5E29] mt-0.5">
                    Hablar con Estela ↗
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Derecha: Filtros & Acordeón */}
          <div className="order-2 lg:order-none lg:col-span-7 space-y-4 lg:space-y-6 min-w-0">
            <div
              role="tablist"
              aria-label="Categorías"
              className="flex flex-nowrap lg:flex-wrap gap-2 overflow-x-auto lg:overflow-visible -mx-6 px-6 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0 pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {categorias.map((cat, idx) => {
                const isCatActive = categoriaActiva === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    id={`faq-tab-${idx}`}
                    aria-selected={isCatActive}
                    aria-controls="faq-tabpanel"
                    onClick={() => {
                      setCategoriaActiva(cat);
                      setOpenIndex(0);
                    }}
                    className={`relative shrink-0 whitespace-nowrap min-h-[44px] font-body text-[10.5px] font-medium uppercase tracking-[0.2em] px-5 rounded-full border transition-colors duration-400 ${
                      isCatActive
                        ? "border-[#161513] text-[#F7F4EE]"
                        : "border-[#161513]/[0.14] bg-[#FCFBF8] text-[#4E4A43] hover:text-[#161513] hover:border-[#9A783C]/60"
                    }`}
                  >
                    {isCatActive && (
                      <m.span
                        layoutId="faq-cat-pill"
                        className="absolute inset-0 rounded-full bg-[#161513] -z-0"
                        transition={{ duration: 0.45, ease: LUX_EASE }}
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id="faq-tabpanel"
              aria-labelledby={`faq-tab-${Math.max(0, categorias.indexOf(categoriaActiva))}`}
              className="divide-y divide-[#161513]/[0.09] rounded-3xl lux-light-surface overflow-hidden"
            >
              {filtradas.length > 0 ? (
                filtradas.map((faq, i) => {
                  const isOpen = openIndex === i;
                  const panelId = `faq-panel-${i}`;
                  return (
                    <m.div
                      key={faq.pregunta}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{
                        duration: 0.7,
                        delay: Math.min(i, 5) * 0.06,
                        ease: LUX_EASE,
                      }}
                      className={`transition-colors duration-400 ${
                        isOpen ? "bg-[#F4F0E8]/70" : "hover:bg-[#F7F4EE]/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggle(i)}
                        className="w-full min-h-[60px] flex items-center justify-between gap-4 px-5 py-4 sm:px-7 sm:py-6 text-left group"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                      >
                        <span className="flex items-baseline gap-3 sm:gap-4">
                          <span className="hidden sm:inline font-mono text-xs text-[#7D5E29] shrink-0">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="font-display text-[#161513] group-hover:text-[#9A783C] transition-colors duration-400 text-[1.15rem] sm:text-xl leading-snug">
                            {faq.pregunta}
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className={`shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-base transition-all duration-500 ${
                            isOpen
                              ? "rotate-45 bg-[#161513] text-[#F7F4EE]"
                              : "border border-[#161513]/[0.18] text-[#4E4A43]"
                          }`}
                        >
                          +
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <m.div
                            id={panelId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              duration: 0.45,
                              ease: LUX_EASE,
                            }}
                            className="overflow-hidden"
                          >
                            <p className="px-5 pb-5 sm:px-7 sm:pb-6 sm:pl-[3.75rem] font-body text-[15px] sm:text-sm text-[#4E4A43] leading-relaxed font-normal">
                              {faq.respuesta}
                            </p>
                          </m.div>
                        )}
                      </AnimatePresence>
                    </m.div>
                  );
                })
              ) : (
                <div className="py-12 px-6 text-center text-[#5E584F] font-body text-[15px] sm:text-sm">
                  No se encontraron consultas con el término ingresado.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
