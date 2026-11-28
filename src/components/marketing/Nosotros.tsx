"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShieldCheck, MapPin, Award, ArrowUpRight } from "lucide-react";
import { LUX_EASE } from "@/lib/animation-config";
import {
  SplitLineReveal,
  HairlineReveal,
  ParallaxImageFrame,
} from "@/components/ui/LuxuryMotion";

export interface PerfilProps {
  nombre?: string;
  titulo?: string;
  matricula?: string;
  colegio?: string;
  foto?: string;
  bio?: string;
  cobertura?: string;
  whatsapp?: string;
  fraseConfianza?: string;
  subfraseConfianza?: string;
}

export default function Nosotros({ perfil }: { perfil?: PerfilProps }) {
  const nombreEstela = perfil?.nombre || "Estela Mari Rojas";
  const matriculaEstela = perfil?.matricula || "Mat. 35 RP 2026";
  const colegioEstela =
    perfil?.colegio ||
    "Colegio de Martilleros y Corredores Públicos de Río Negro (IV Circunscripción)";
  const fotoEstela =
    perfil?.foto && perfil.foto !== "/estela.jpg"
      ? perfil.foto
      : "/estela-avatar.jpg";

  const rawCobertura = perfil?.cobertura || "";
  const coberturaEstela =
    rawCobertura &&
    !rawCobertura.toLowerCase().includes("neuqu") &&
    !rawCobertura.toLowerCase().includes("menuco")
      ? rawCobertura
      : "Cipolletti, Bariloche, General Roca & Catriel";

  const whatsappEstela = perfil?.whatsapp || "5492996095742";
  const fraseConfianza =
    perfil?.fraseConfianza ||
    "El verdadero lujo inmobiliario es la certeza jurídica y la discreción.";
  const subfraseConfianza =
    perfil?.subfraseConfianza ||
    "Cada operación se construye con documentación verificada, acuerdos escritos con precisión y acompañamiento personal colegiado hasta la escritura.";

  const pilares = [
    {
      Icon: Award,
      label: "Matrícula Oficial",
      value: matriculaEstela,
      sub: colegioEstela,
    },
    {
      Icon: MapPin,
      label: "Jurisdicción",
      value: coberturaEstela,
      sub: "Exclusivamente Provincia de Río Negro",
    },
    {
      Icon: ShieldCheck,
      label: "Dirección Directa",
      value: "Compra-Venta · Tasaciones · Desarrollos",
      sub: "Atención confidencial sin intermediarios",
    },
  ];

  return (
    <section className="py-24 lg:py-32 bg-[#0A0E17] border-y border-white/[0.06] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="lux-surface rounded-3xl p-7 sm:p-11 lg:p-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Retrato Editorial con Parallax + Marco Arquitectónico */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-[380px] relative">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-3 rounded-3xl border border-dorado/20 pointer-events-none"
                />
                <ParallaxImageFrame
                  className="aspect-[4/5] w-full rounded-2xl bg-[#070A10] border border-dorado/30 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9)]"
                  intensity={14}
                >
                  <Image
                    src={fotoEstela}
                    alt={`${nombreEstela} — Martillera Colegiada ALTUM SCI`}
                    fill
                    sizes="(max-width: 768px) 340px, 400px"
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070A10]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#070A10]/82 backdrop-blur-md border border-dorado/30">
                    <span className="font-body text-[10px] uppercase tracking-[0.2em] text-[#F4EFE6]/90">
                      Firma Colegiada
                    </span>
                    <span className="font-body text-[10px] uppercase tracking-[0.2em] text-champagne">
                      {matriculaEstela}
                    </span>
                  </div>
                </ParallaxImageFrame>
              </div>
            </div>

            {/* Perfil Ejecutivo */}
            <div className="lg:col-span-7 space-y-7">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-px w-8 bg-dorado/75" />
                  <span className="lux-eyebrow text-[10px] text-champagne">
                    Dirección Titular · ALTUM SCI
                  </span>
                </div>

                <h2
                  className="lux-display text-[#F4EFE6]"
                  style={{ fontSize: "clamp(2.35rem, 4.2vw, 3.6rem)" }}
                >
                  <SplitLineReveal>
                    {nombreEstela.split(" ")[0]}{" "}
                    {nombreEstela.split(" ")[1] || ""}{" "}
                    <em className="rd-serif text-champagne">
                      {nombreEstela.split(" ").slice(2).join(" ") || "Rojas"}
                    </em>
                  </SplitLineReveal>
                </h2>
                <p className="lux-eyebrow text-[10.5px] text-[#F4EFE6]/55 mt-2.5">
                  {perfil?.titulo || "Martillera y Corredora Pública Colegiada"}
                </p>
              </div>

              <motion.blockquote
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.08, ease: LUX_EASE }}
                className="p-6 sm:p-7 rounded-2xl bg-white/[0.025] border-l-2 border-champagne"
              >
                <p className="font-display italic text-[#F4EFE6] text-xl sm:text-2xl leading-snug">
                  &ldquo;{fraseConfianza}&rdquo;
                </p>
                <p className="font-body text-[#F4EFE6]/62 text-sm leading-relaxed mt-3 font-light">
                  {subfraseConfianza}
                </p>
              </motion.blockquote>

              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
                {pilares.map(({ Icon, label, value, sub }, idx) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.75,
                      delay: 0.1 + idx * 0.08,
                      ease: LUX_EASE,
                    }}
                    className="p-5 hover:bg-white/[0.03] transition-colors duration-400"
                  >
                    <div className="flex items-center gap-2 mb-2.5">
                      <Icon className="w-4 h-4 text-champagne" strokeWidth={1.6} />
                      <span className="font-body text-[9.5px] uppercase tracking-[0.2em] text-[#F4EFE6]/45">
                        {label}
                      </span>
                    </div>
                    <p className="font-display text-base text-[#F4EFE6] leading-snug">
                      {value}
                    </p>
                    <p className="font-body text-xs text-[#F4EFE6]/50 mt-1.5 leading-snug font-light">
                      {sub}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <a
                  href={`https://wa.me/${whatsappEstela.replace(/\D/g, "")}?text=Hola%20Estela%20Mari%20Rojas%20(ALTUM%20SCI)%2C%20quisiera%20coordinar%20una%20entrevista%20privada.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lux-btn !h-12 !pl-6 !pr-2"
                >
                  <span className="rd-roll">
                    <span>Hablar con Estela</span>
                    <span aria-hidden="true">Hablar con Estela</span>
                  </span>
                  <span className="rd-btn__icon !w-8 !h-8">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </a>
                <Link
                  href="/servicios"
                  className="inline-flex items-center justify-center px-6 h-12 rounded-full border border-white/15 text-[#F4EFE6]/80 hover:border-champagne hover:text-champagne font-body text-[10.5px] uppercase tracking-[0.2em] transition-colors duration-400"
                >
                  Conocer Práctica
                </Link>
              </div>
            </div>
          </div>

          <HairlineReveal className="mt-14 mb-12" />

          {/* Trazabilidad de Operaciones en Río Negro */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-dorado/75" />
                <span className="lux-eyebrow text-[10px] text-champagne">
                  Operaciones Recientes · Provincia de Río Negro
                </span>
              </div>
              <span className="font-body text-[10px] uppercase tracking-[0.2em] text-[#F4EFE6]/40">
                Confidencialidad Protegida
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
              {[
                {
                  code: "RESIDENCIA PRIVADA · CIPOLLETTI",
                  titulo: "Compraventa off-market en barrio cerrado",
                  resultado:
                    "Auditoría dominial completa, negociación confidencial entre partes y escrituración directa sin exposición pública.",
                  metrica: "Operación cerrada",
                },
                {
                  code: "CORDILLERA · BARILOCHE",
                  titulo: "Adquisición remota con representación integral",
                  resultado:
                    "Recorridos en alta definición, verificación urbanística y coordinación notarial para comprador residente en el exterior.",
                  metrica: "Firma remota asistida",
                },
                {
                  code: "PERITAJE OFICIAL · GENERAL ROCA",
                  titulo: "Tasación colegiada de chacra y subdivisión",
                  resultado:
                    "Dictamen técnico oficial respaldado por firma matriculada sobre comparables reales del Alto Valle rionegrino.",
                  metrica: "Dictamen en 48 hs",
                },
              ].map((caso, idx) => (
                <motion.div
                  key={caso.code}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.75,
                    delay: idx * 0.1,
                    ease: LUX_EASE,
                  }}
                  className="p-6 sm:p-7 flex flex-col justify-between hover:bg-white/[0.03] transition-colors duration-400"
                >
                  <div>
                    <span className="block font-body text-[9.5px] uppercase tracking-[0.2em] text-champagne mb-3">
                      {caso.code}
                    </span>
                    <h3 className="font-display text-xl text-[#F4EFE6] leading-snug mb-2.5">
                      {caso.titulo}
                    </h3>
                    <p className="font-body text-xs sm:text-sm text-[#F4EFE6]/60 leading-relaxed font-light">
                      {caso.resultado}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                    <span className="font-body text-[10px] uppercase tracking-[0.18em] text-champagne">
                      ✦ {caso.metrica}
                    </span>
                    <span className="font-body text-[10px] uppercase tracking-[0.18em] text-[#F4EFE6]/35">
                      Mat. 35 RP
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
