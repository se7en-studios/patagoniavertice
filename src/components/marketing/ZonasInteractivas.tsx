"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import type { ZonaConfig } from "@/lib/site-config-types";
import { LUX_EASE } from "@/lib/animation-config";
import { SplitLineReveal, HairlineReveal } from "@/components/ui/LuxuryMotion";

interface ZonaInfo {
  id: string;
  nombre: string;
  region: string;
  coords: string;
  tagline: string;
  descripcion: string;
  destacados: string[];
  imagen: string;
  enlace: string;
  enfoque: string;
}

const ZONAS_RIO_NEGRO: ZonaInfo[] = [
  {
    id: "cipolletti",
    nombre: "Cipolletti",
    region: "Alto Valle · Río Negro",
    coords: "38°56'S · 67°59'W",
    tagline: "Residencias contemporáneas y barrios cerrados consolidados",
    descripcion:
      "El enclave residencial más valorado del Alto Valle rionegrino. Entornos arbolados, clubes de campo con seguridad permanente y arquitectura moderna de liquidez patrimonial sostenida.",
    destacados: [
      "Barrios cerrados y clubes de campo consolidados",
      "Residencias de diseño y semipisos de categoría",
      "Entorno verde, privacidad y serenidad urbana",
      "Auditoría dominial completa previa a cada operación",
    ],
    imagen: "/luxury/cipolletti-villa.jpg",
    enlace: "/inmobiliaria-cipoletti",
    enfoque: "Residencias & Barrios Privados",
  },
  {
    id: "bariloche",
    nombre: "San Carlos de Bariloche",
    region: "Cordillera · Río Negro",
    coords: "41°08'S · 71°18'W",
    tagline: "Arquitectura andina, lagos y refugios de máxima reserva",
    descripcion:
      "Destino patrimonial por excelencia de la cordillera rionegrina. Residencias de autor frente al paisaje andino, lotes panorámicos reservados y activos con proyección internacional.",
    destacados: [
      "Residencias de montaña y visuales panorámicas abiertas",
      "Enclaves exclusivos de altísima privacidad",
      "Operatoria remota asistida para compradores del exterior",
      "Asesoría urbanística y notarial integral",
    ],
    imagen: "/luxury/bariloche-estate.jpg",
    enlace: "/proyectos?ciudad=San+Carlos+de+Bariloche",
    enfoque: "Cordillera & Segunda Residencia",
  },
  {
    id: "general-roca",
    nombre: "General Roca",
    region: "Alto Valle · Río Negro",
    coords: "39°01'S · 67°34'W",
    tagline: "Chacras de autor, fincas privadas y desarrollos",
    descripcion:
      "El corazón histórico y productivo del Alto Valle rionegrino. Chacras parquizadas con alamedas centenarias, fracciones con derecho de riego y loteos residenciales de alto estándar.",
    destacados: [
      "Chacras de descanso con arboledas consolidadas",
      "Desarrollos residenciales en expansión ordenada",
      "Conectividad estratégica en todo el Alto Valle",
      "Mensuras verificadas y títulos perfectos",
    ],
    imagen: "/luxury/roca-chacra.jpg",
    enlace: "/propiedades-rio-negro",
    enfoque: "Chacras, Fincas & Loteos",
  },
  {
    id: "catriel",
    nombre: "Catriel",
    region: "Norte Rionegrino · Río Negro",
    coords: "37°52'S · 67°47'W",
    tagline: "Activos corporativos y estratégicos en el norte provincial",
    descripcion:
      "Plaza clave del norte de Río Negro con demanda sostenida de inmuebles residenciales, viviendas ejecutivas y fracciones estratégicas gestionadas bajo contratos colegiados.",
    destacados: [
      "Propiedades acondicionadas para ejecutivos y empresas",
      "Fracciones estratégicas con accesos consolidados",
      "Administración profesional y contratos supervisados",
      "Gestión integral llave en mano en Río Negro",
    ],
    imagen: "/luxury/private-salon.jpg",
    enlace: "/inmobiliaria-catriel",
    enfoque: "Activos Corporativos & Desarrollo",
  },
];

export default function ZonasInteractivas({
  zonasCustom,
}: {
  zonasCustom?: ZonaConfig[];
}) {
  const zonasFiltradas = (() => {
    if (!zonasCustom || zonasCustom.length === 0) return ZONAS_RIO_NEGRO;
    const activeIds = new Set(
      zonasCustom
        .filter((z) => z.activo !== false)
        .map((z) => z.id)
        .filter((id) => !id.includes("menuco") && !id.includes("neuq")),
    );
    const matched = ZONAS_RIO_NEGRO.filter((z) => activeIds.has(z.id));
    return matched.length > 0 ? matched : ZONAS_RIO_NEGRO;
  })();

  const [activaId, setActivaId] = useState(zonasFiltradas[0].id);
  const zonaActiva =
    zonasFiltradas.find((z) => z.id === activaId) ?? zonasFiltradas[0];

  return (
    <section className="py-24 lg:py-32 bg-[#070A10] relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(860px circle at 82% 25%, rgba(201,168,92,0.07), transparent 62%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        {/* Cabecera */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75, ease: LUX_EASE }}
              className="flex items-center gap-3 mb-4"
            >
              <span className="h-px w-8 bg-dorado/75" />
              <span className="lux-eyebrow text-[10px] text-champagne">
                Presencia Exclusiva · Provincia de Río Negro
              </span>
            </motion.div>

            <h2
              className="lux-display text-[#F4EFE6]"
              style={{ fontSize: "clamp(2.4rem, 4.6vw, 4rem)" }}
            >
              <SplitLineReveal>
                Territorios{" "}
                <em className="rd-serif text-champagne">rionegrinos</em>
              </SplitLineReveal>
            </h2>
          </div>

          <p className="font-body text-[#F4EFE6]/60 text-sm lg:text-base max-w-md font-light leading-relaxed">
            Conocimiento profundo de cada micro-mercado de la Provincia de Río
            Negro, del Alto Valle a la Cordillera.
          </p>
        </div>

        <HairlineReveal className="mb-12" />

        {/* Selector + Escenario Editorial */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Lista de Zonas con barra activa layoutId */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
            {zonasFiltradas.map((zona, idx) => {
              const isSelected = zona.id === zonaActiva.id;
              return (
                <button
                  key={zona.id}
                  type="button"
                  onClick={() => setActivaId(zona.id)}
                  className={`group relative text-left p-6 rounded-2xl border transition-all duration-500 overflow-hidden ${
                    isSelected
                      ? "bg-[#111828] border-champagne/50 shadow-[0_22px_54px_-22px_rgba(0,0,0,0.9)]"
                      : "bg-white/[0.02] border-white/[0.07] hover:bg-white/[0.04] hover:border-dorado/25"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="zona-active-accent"
                      className="absolute left-0 top-3 bottom-3 w-[2px] rounded-full bg-champagne"
                      transition={{ duration: 0.55, ease: LUX_EASE }}
                    />
                  )}
                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <span className="font-body text-[10px] uppercase tracking-[0.22em] text-champagne/85">
                      0{idx + 1} · {zona.region}
                    </span>
                    <ArrowUpRight
                      className={`w-4 h-4 transition-all duration-500 ${
                        isSelected
                          ? "text-champagne translate-x-0.5 -translate-y-0.5"
                          : "text-[#F4EFE6]/25 group-hover:text-champagne"
                      }`}
                    />
                  </div>
                  <h3
                    className={`font-display text-2xl transition-colors duration-400 ${
                      isSelected
                        ? "text-[#F4EFE6]"
                        : "text-[#F4EFE6]/70 group-hover:text-[#F4EFE6]"
                    }`}
                  >
                    {zona.nombre}
                  </h3>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs font-body">
                    <span className="text-[#F4EFE6]/50 line-clamp-1">
                      {zona.enfoque}
                    </span>
                    <span className="font-mono text-[9.5px] text-[#F4EFE6]/30 shrink-0">
                      {zona.coords}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Panel Visual y Editorial de la Zona Activa */}
          <div className="lg:col-span-7">
            <div className="lux-surface rounded-3xl overflow-hidden h-full flex flex-col">
              <div className="relative h-72 sm:h-88 overflow-hidden bg-[#070A10]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={zonaActiva.id}
                    initial={{ opacity: 0, scale: 1.07 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.85, ease: LUX_EASE }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={zonaActiva.imagen}
                      alt={`${zonaActiva.nombre}, Provincia de Río Negro`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 720px"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/30 to-transparent" />

                <div className="absolute top-5 right-5 px-3.5 py-1.5 rounded-full bg-[#070A10]/75 backdrop-blur-md border border-dorado/30 font-mono text-[10px] text-champagne">
                  {zonaActiva.coords}
                </div>

                <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 font-body text-[10px] uppercase tracking-[0.22em] text-champagne mb-1.5">
                      <MapPin className="w-3 h-3" />
                      {zonaActiva.region}
                    </span>
                    <h3 className="font-display text-3xl sm:text-4xl text-[#F4EFE6]">
                      {zonaActiva.nombre}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between gap-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={zonaActiva.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.55, ease: LUX_EASE }}
                    className="space-y-5"
                  >
                    <p className="font-display italic text-xl sm:text-2xl text-champagne">
                      {zonaActiva.tagline}
                    </p>
                    <p className="font-body text-sm text-[#F4EFE6]/68 leading-relaxed font-light">
                      {zonaActiva.descripcion}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {zonaActiva.destacados.map((d, i) => (
                        <motion.div
                          key={d}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.45,
                            delay: i * 0.06,
                            ease: LUX_EASE,
                          }}
                          className="flex items-start gap-2.5 text-xs font-body text-[#F4EFE6]/82"
                        >
                          <span className="text-champagne mt-0.5">✦</span>
                          <span>{d}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={zonaActiva.enlace}
                    className="lux-btn !h-11 !pl-5 !pr-2"
                  >
                    <span className="rd-roll">
                      <span>Explorar {zonaActiva.nombre}</span>
                      <span aria-hidden="true">
                        Explorar {zonaActiva.nombre}
                      </span>
                    </span>
                    <span className="rd-btn__icon !w-7 !h-7">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>

                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Hola Estela (ALTUM SCI), quisiera consultar por propiedades disponibles en ${zonaActiva.nombre}, Río Negro.`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-body text-[10.5px] uppercase tracking-[0.22em] text-champagne hover:text-[#F4EFE6] transition-colors"
                  >
                    Consulta directa →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
