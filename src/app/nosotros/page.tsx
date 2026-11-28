import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import { Eye, Handshake, Shield, Star, Compass, Award } from "lucide-react";

export const metadata: Metadata = pageMeta({
  title: "Nosotros",
  description:
    "Conocé a ALTUM SCI y a la Martillera Colegiada Estela Mari Rojas (Mat. 35 RP 2026): firma inmobiliaria boutique en la Provincia de Río Negro.",
  path: "/nosotros",
});

const valores = [
  {
    icon: Eye,
    titulo: "Criterio Patrimonial",
    descripcion:
      "Seleccionamos propiedades con fundamentos reales de ubicación, arquitectura y proyección en Río Negro.",
  },
  {
    icon: Handshake,
    titulo: "Trato Titular",
    descripcion:
      "Cada cliente es acompañado personalmente desde la primera entrevista hasta la escritura.",
  },
  {
    icon: Shield,
    titulo: "Seguridad Jurídica",
    descripcion:
      "Auditoría dominial, mensuras y revisión notarial estricta antes de cada compromiso.",
  },
  {
    icon: Star,
    titulo: "Confidencialidad",
    descripcion:
      "Manejo reservado de valores, identidades y operaciones off-market.",
  },
  {
    icon: Compass,
    titulo: "Conocimiento Local",
    descripcion:
      "Dominio territorial del Alto Valle, la Cordillera y el norte rionegrino.",
  },
  {
    icon: Award,
    titulo: "Respaldo Colegiado",
    descripcion:
      "Matrícula oficial vigente en el Colegio de Martilleros de la Provincia de Río Negro.",
  },
];

export default function NosotrosPage() {
  return (
    <main className="bg-[#F7F4EE] text-[#161513] min-h-screen">
      {/* Hero */}
      <section className="relative pt-40 pb-28 overflow-hidden border-b border-[#161513]/[0.09]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(840px circle at 75% 15%, rgba(154,120,60,0.09), transparent 60%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 z-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              ALTUM SCI · Provincia de Río Negro
            </span>
          </div>
          <h1
            className="lux-display text-[#161513] mb-6 max-w-3xl"
            style={{ fontSize: "clamp(2.8rem, 5.8vw, 5rem)" }}
          >
            Dirección &amp;{" "}
            <em className="rd-serif text-[#9A783C]">filosofía</em>
          </h1>
          <p className="font-body text-[#4E4A43] text-base leading-relaxed max-w-xl font-normal">
            Una firma inmobiliaria boutique dedicada a propiedades seleccionadas
            en la Provincia de Río Negro. Discreción absoluta, rigor jurídico y
            atención personal.
          </p>
        </div>
      </section>

      {/* Historia & Credencial */}
      <section className="py-24 bg-[#EFEAE0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-20">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#9A783C]" />
                <span className="lux-eyebrow text-[10px] text-[#9A783C]">
                  Identidad de Firma
                </span>
              </div>
              <h2 className="lux-display text-3xl lg:text-5xl text-[#161513]">
                Servicio a medida,{" "}
                <em className="rd-serif text-[#9A783C]">calidad sin atajos</em>
              </h2>
              <div className="space-y-4 font-body text-[#4E4A43] text-sm lg:text-base leading-relaxed font-normal">
                <p>
                  ALTUM SCI nace del conocimiento profundo del mercado
                  inmobiliario de la Provincia de Río Negro y la convicción de
                  que cada operación patrimonial requiere dedicación exclusiva.
                </p>
                <p>
                  Trabajamos con una cartera selecta —sin volumen masivo— para
                  garantizar auditoría técnica y jurídica rigurosa en cada
                  propiedad que representamos.
                </p>
                <p>
                  Desde la tasación inicial hasta la escritura traslativa de
                  dominio, protegemos la tranquilidad y privacidad de cada parte.
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-[4/5] rounded-3xl overflow-hidden relative border border-[#161513]/[0.1] shadow-[0_28px_70px_-28px_rgba(22,21,19,0.22)]">
                <Image
                  src="/estela-avatar.jpg"
                  alt="Estela Mari Rojas — ALTUM SCI"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#161513]/55 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-[#FCFBF8]/95 backdrop-blur-md border border-[#161513]/[0.08] px-5 py-4 shadow-sm">
                  <p className="font-display text-2xl text-[#161513]">
                    Estela Mari Rojas
                  </p>
                  <p className="font-body text-xs uppercase tracking-[0.2em] text-[#9A783C] mt-1 font-medium">
                    Martillera &amp; Corredora Pública · Mat. 35 RP 2026
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Valores */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {valores.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.titulo}
                  className="p-8 rounded-3xl lux-surface lux-surface-hover"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#EFEAE0] border border-[#9A783C]/25 flex items-center justify-center text-[#9A783C] mb-6">
                    <Icon size={20} strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display text-[#161513] text-2xl mb-3">
                    {v.titulo}
                  </h3>
                  <p className="font-body text-[#4E4A43] text-sm leading-relaxed font-normal">
                    {v.descripcion}
                  </p>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div className="mt-20 p-10 sm:p-14 rounded-3xl lux-surface text-center space-y-6">
            <h2 className="lux-display text-3xl lg:text-4xl text-[#161513]">
              Explore nuestra cartera en{" "}
              <em className="rd-serif text-[#9A783C]">Río Negro</em>
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <Link
                href="/proyectos"
                className="btn-shimmer-ink inline-flex items-center justify-center rounded-full px-10 py-4 text-[#F7F4EE] font-body text-[11px] tracking-[0.22em] font-medium uppercase"
              >
                Ver Propiedades
              </Link>
              <Link
                href="/contacto"
                className="inline-flex items-center justify-center rounded-full px-10 py-4 border border-[#161513]/[0.18] bg-[#FCFBF8] text-[#161513] font-body text-[11px] font-medium tracking-[0.2em] uppercase hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
              >
                Contacto Privado
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
