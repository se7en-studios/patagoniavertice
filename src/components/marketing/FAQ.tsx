"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { faqs } from "@/components/seo/faqData";
import type { FaqLandingItem } from "@/lib/site-config-types";
import { LUX_EASE } from "@/lib/animation-config";
import { SplitLineReveal } from "@/components/ui/LuxuryMotion";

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
      className="py-20 lg:py-28 bg-[#070A10] relative overflow-hidden text-[#F4EFE6]"
      aria-labelledby="faq-heading"
      id="faq"
    >
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Izquierda: Cabecera & Contacto */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 lg:self-start space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-dorado/75" />
              <span className="lux-eyebrow text-[10px] text-champagne">
                Preguntas Frecuentes
              </span>
            </div>

            <h2
              id="faq-heading"
              className="lux-display text-[#F4EFE6]"
              style={{ fontSize: "clamp(2.35rem, 4.2vw, 3.6rem)" }}
            >
              <SplitLineReveal>
                Consultas{" "}
                <em className="rd-serif text-champagne">habituales</em>
              </SplitLineReveal>
            </h2>

            <p className="font-body text-[#F4EFE6]/62 text-sm lg:text-base leading-relaxed font-light">
              Protocolo de confidencialidad, adquisiciones a distancia,
              tasaciones oficiales y marco legal en la Provincia de Río Negro.
            </p>

            {/* Buscador sobrio */}
            <div className="relative">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                aria-label="Buscar en las preguntas frecuentes"
                placeholder="Buscar consulta (ej: tasación, confidencial, escritura)..."
                className="w-full rounded-full bg-white/[0.03] border border-white/12 px-6 py-3.5 text-sm font-body text-[#F4EFE6] placeholder:text-[#F4EFE6]/38 focus:outline-none focus:border-champagne transition-colors"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  aria-label="Borrar búsqueda"
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-[#F4EFE6]/50 hover:text-[#F4EFE6] text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="pt-2">
              <a
                href="https://wa.me/5492996095742?text=Hola%20Estela%20(ALTUM%20SCI)%2C%20tengo%20una%20consulta%20privada%20sobre%20operaciones%20en%20R%C3%ADo%20Negro."
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 p-4 rounded-2xl lux-surface lux-surface-hover"
              >
                <div className="relative w-12 h-12 rounded-full overflow-hidden ring-1 ring-dorado/60 shrink-0">
                  <Image
                    src="/estela-avatar.jpg"
                    alt="Estela Mari Rojas"
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block font-display text-base text-[#F4EFE6] group-hover:text-champagne transition-colors">
                    ¿Tiene una consulta puntual?
                  </span>
                  <span className="block font-body text-[10px] uppercase tracking-[0.2em] text-champagne/80 mt-0.5">
                    Conversar directamente con Estela ↗
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Derecha: Filtros & Acordeón */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap gap-2">
              {categorias.map((cat) => {
                const isCatActive = categoriaActiva === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoriaActiva(cat);
                      setOpenIndex(0);
                    }}
                    className={`relative font-body text-[10.5px] uppercase tracking-[0.2em] px-5 py-2.5 rounded-full border transition-colors duration-400 ${
                      isCatActive
                        ? "border-champagne text-champagne"
                        : "border-white/10 bg-white/[0.02] text-[#F4EFE6]/55 hover:text-[#F4EFE6] hover:border-white/25"
                    }`}
                  >
                    {isCatActive && (
                      <motion.span
                        layoutId="faq-cat-pill"
                        className="absolute inset-0 rounded-full bg-dorado/15 -z-0"
                        transition={{ duration: 0.45, ease: LUX_EASE }}
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="divide-y divide-white/[0.08] rounded-3xl lux-surface overflow-hidden">
              {filtradas.length > 0 ? (
                filtradas.map((faq, i) => {
                  const isOpen = openIndex === i;
                  return (
                    <motion.div
                      key={faq.pregunta}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{
                        duration: 0.7,
                        delay: Math.min(i, 5) * 0.06,
                        ease: LUX_EASE,
                      }}
                      className={`px-7 py-6 transition-colors duration-400 ${
                        isOpen ? "bg-white/[0.03]" : "hover:bg-white/[0.02]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggle(i)}
                        className="w-full flex items-start justify-between gap-4 text-left group"
                        aria-expanded={isOpen}
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="font-display text-base text-champagne/80 shrink-0">
                            0{i + 1}
                          </span>
                          <span className="font-display text-[#F4EFE6] group-hover:text-champagne transition-colors duration-400 text-lg sm:text-xl leading-snug">
                            {faq.pregunta}
                          </span>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-sm transition-all duration-500 ${
                            isOpen
                              ? "rotate-45 bg-dorado text-[#070A10]"
                              : "border border-white/15 text-[#F4EFE6]/70"
                          }`}
                        >
                          +
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              duration: 0.45,
                              ease: LUX_EASE,
                            }}
                            className="overflow-hidden"
                          >
                            <p className="pt-4 pl-9 font-body text-sm text-[#F4EFE6]/65 leading-relaxed font-light">
                              {faq.respuesta}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })
              ) : (
                <div className="py-14 text-center text-[#F4EFE6]/50 font-body text-sm">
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
