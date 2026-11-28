"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  SplitLineReveal,
  HairlineReveal,
  ParallaxImageFrame,
  ScrollLateralGlide,
} from "@/components/ui/LuxuryMotion";
import { GsapApertureReveal } from "@/components/ui/GsapApertureReveal";
import { KineticCard3D, MagneticPull } from "@/components/ui/KineticCard3D";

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

const PRACTICA_EJES = [
  {
    num: "01",
    titulo: "Comercialización Privada",
    detalle:
      "Residencias, lotes exclusivos y chacras en Río Negro bajo calificación previa y confidencialidad.",
    href: "/proyectos",
    cta: "Ver cartera",
  },
  {
    num: "02",
    titulo: "Tasaciones Periciales · 48 hs",
    detalle:
      "Dictámenes técnicos oficiales con firma colegiada sobre escrituras reales del Alto Valle y Cordillera.",
    href: "/contacto?tipo=tasacion",
    cta: "Solicitar valuación",
  },
  {
    num: "03",
    titulo: "Auditoría & Gestión Remota",
    detalle:
      "Revisión dominial previa, recorridos en vivo en alta definición y acompañamiento notarial hasta escritura.",
    href: "/servicios",
    cta: "Conocer práctica",
  },
];

export default function Nosotros({ perfil }: { perfil?: PerfilProps }) {
  const nombreEstela = perfil?.nombre || "Estela Mari Rojas";
  const matriculaEstela = perfil?.matricula || "Mat. 35 RP 2026";
  const colegioEstela =
    perfil?.colegio ||
    "Colegio de Martilleros y Corredores Públicos de Río Negro";
  const fotoEstela =
    perfil?.foto && perfil.foto !== "/estela.jpg"
      ? perfil.foto
      : "/estela-avatar.jpg";

  const whatsappEstela = (perfil?.whatsapp || "5492996095742").replace(
    /\D/g,
    "",
  );
  const fraseConfianza =
    perfil?.fraseConfianza ||
    "El verdadero lujo inmobiliario es la certeza jurídica y la discreción.";

  return (
    <section
      id="sec-tasador"
      className="py-20 lg:py-28 bg-[#0A0E17] border-t border-white/[0.06] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Cierre Ejecutivo Minimalista: Dirección Titular */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Retrato Editorial con Apertura GSAP + Tilt 3D */}
          <div className="lg:col-span-4 flex justify-center lg:justify-start">
            <div className="w-full max-w-[330px] relative">
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -inset-2.5 rounded-3xl border border-dorado/20 pointer-events-none"
              />
              <GsapApertureReveal direction="left">
                <KineticCard3D maxTilt={3.5} className="rounded-2xl">
                  <ParallaxImageFrame
                    className="aspect-[4/5] w-full rounded-2xl bg-[#070A10] border border-dorado/30 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)]"
                    intensity={12}
                    horizontalShift={10}
                  >
                    <Image
                      src={fotoEstela}
                      alt={`${nombreEstela} — Martillera Colegiada ALTUM SCI`}
                      fill
                      sizes="(max-width: 768px) 320px, 340px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070A10]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#070A10]/82 backdrop-blur-md border border-dorado/30">
                      <span className="font-body text-[9.5px] uppercase tracking-[0.2em] text-[#F4EFE6]/85">
                        Titular
                      </span>
                      <span className="font-mono text-[10px] text-champagne">
                        {matriculaEstela}
                      </span>
                    </div>
                  </ParallaxImageFrame>
                </KineticCard3D>
              </GsapApertureReveal>
            </div>
          </div>

          {/* Dirección & Contacto Directo (desliza desde la derecha) */}
          <ScrollLateralGlide
            direction="right"
            distance={44}
            className="lg:col-span-8"
          >
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-3.5">
                  <span className="h-px w-8 bg-dorado/75" />
                  <span className="lux-eyebrow text-[10px] text-champagne">
                    Dirección Titular · Provincia de Río Negro
                  </span>
                </div>

                <h2
                  className="lux-display text-[#F4EFE6]"
                  style={{ fontSize: "clamp(2.25rem, 4vw, 3.5rem)" }}
                >
                  <SplitLineReveal>
                    {nombreEstela.split(" ")[0]}{" "}
                    {nombreEstela.split(" ")[1] || ""}{" "}
                    <em className="rd-serif text-champagne">
                      {nombreEstela.split(" ").slice(2).join(" ") || "Rojas"}
                    </em>
                  </SplitLineReveal>
                </h2>

                <p className="font-body text-[11px] uppercase tracking-[0.22em] text-[#F4EFE6]/50 mt-2">
                  {perfil?.titulo || "Martillera y Corredora Pública Colegiada"}{" "}
                  · {colegioEstela}
                </p>
              </div>

              <blockquote className="pl-5 border-l border-champagne/70">
                <p className="font-editorial italic text-[#F4EFE6] text-2xl sm:text-[1.75rem] leading-snug">
                  &ldquo;{fraseConfianza}&rdquo;
                </p>
              </blockquote>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <MagneticPull strength={0.18}>
                  <a
                    href={`https://wa.me/${whatsappEstela}?text=Hola%20Estela%20Mari%20Rojas%20(ALTUM%20SCI)%2C%20quisiera%20coordinar%20una%20entrevista%20privada%20en%20R%C3%ADo%20Negro.`}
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
                </MagneticPull>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("altum:open-concierge", {
                        detail: { mode: "tasacion" },
                      }),
                    )
                  }
                  className="inline-flex items-center justify-center px-6 h-12 rounded-full border border-white/15 text-[#F4EFE6]/82 hover:border-champagne hover:text-champagne font-body text-[10.5px] uppercase tracking-[0.2em] transition-colors duration-400"
                >
                  Solicitar Tasación Confidencial
                </button>
              </div>
            </div>
          </ScrollLateralGlide>
        </div>

        <HairlineReveal className="my-14" />

        {/* Franja Minimalista de Práctica Profesional (3 Ejes Clave sin ruido visual) */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
          {PRACTICA_EJES.map((eje) => (
            <Link
              key={eje.num}
              href={eje.href}
              className="group py-6 md:py-2 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.22em] text-champagne/80 block mb-2">
                  {eje.num}
                </span>
                <h3 className="font-display text-xl sm:text-[1.35rem] text-[#F4EFE6] group-hover:text-champagne transition-colors duration-400 mb-2">
                  {eje.titulo}
                </h3>
                <p className="font-body text-xs sm:text-sm text-[#F4EFE6]/55 leading-relaxed font-light">
                  {eje.detalle}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-body text-[10px] uppercase tracking-[0.22em] text-champagne/85 group-hover:text-[#F4EFE6] transition-colors">
                <span>{eje.cta}</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
