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
      className="py-20 lg:py-28 bg-[#F7F4EE] relative overflow-hidden text-[#161513] border-t border-[#161513]/[0.08]"
      aria-labelledby="faq-heading"
      id="sec-faq"
    >
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Izquierda: Cabecera & Contacto */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 lg:self-start space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#9A783C]" />
              <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                Preguntas Frecuentes
              </span>
            </div>

            <h2
              id="faq-heading"
              className="lux-display text-[#161513]"
              style={{ fontSize: "clamp(2.35rem, 4.2vw, 3.6rem)" }}
            >
              <SplitLineReveal>
                Consultas{" "}
                <em className="rd-serif text-[#9A783C]">habituales</em>
              </SplitLineReveal>
            </h2>

            <p className="font-body text-[#4E4A43] text-sm lg:text-base leading-relaxed font-normal">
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
                className="w-full rounded-full bg-[#FCFBF8] border border-[#161513]/[0.14] px-6 py-3.5 text-sm font-body text-[#161513] placeholder:text-[#5E584F] focus:outline-none focus:border-[#9A783C] transition-colors"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  aria-label="Borrar búsqueda"
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-[#5E584F] hover:text-[#161513] text-xs"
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
                  <span className="block font-display text-base text-[#161513] group-hover:text-[#9A783C] transition-colors">
                    ¿Tiene una consulta puntual?
                  </span>
                  <span className="block font-body text-[10px] font-medium uppercase tracking-[0.2em] text-[#9A783C] mt-0.5">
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
                    className={`relative font-body text-[10.5px] font-medium uppercase tracking-[0.2em] px-5 py-2.5 rounded-full border transition-colors duration-400 ${
                      isCatActive
                        ? "border-[#161513] text-[#F7F4EE]"
                        : "border-[#161513]/[0.14] bg-[#FCFBF8] text-[#4E4A43] hover:text-[#161513] hover:border-[#9A783C]/60"
                    }`}
                  >
                    {isCatActive && (
                      <motion.span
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

            <div className="divide-y divide-[#161513]/[0.09] rounded-3xl lux-light-surface overflow-hidden">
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
                        isOpen ? "bg-[#F4F0E8]/70" : "hover:bg-[#F7F4EE]/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggle(i)}
                        className="w-full flex items-start justify-between gap-4 text-left group"
                        aria-expanded={isOpen}
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono text-xs text-[#9A783C] shrink-0">
                            0{i + 1}
                          </span>
                          <span className="font-display text-[#161513] group-hover:text-[#9A783C] transition-colors duration-400 text-lg sm:text-xl leading-snug">
                            {faq.pregunta}
                          </span>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-sm transition-all duration-500 ${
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
                            <p className="pt-4 pl-9 font-body text-sm text-[#4E4A43] leading-relaxed font-normal">
                              {faq.respuesta}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })
              ) : (
                <div className="py-14 text-center text-[#5E584F] font-body text-sm">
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
