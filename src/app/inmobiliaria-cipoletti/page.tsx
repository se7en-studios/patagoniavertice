import type { Metadata } from "next";
import { pageMeta, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = pageMeta({
  title: "Inmobiliaria en Cipolletti | Propiedades Exclusivas en Río Negro",
  description:
    "Residencias en barrios cerrados, lotes seleccionados y tasaciones oficiales en Cipolletti, Provincia de Río Negro. Dirección directa de Estela Mari Rojas (Mat. 35 RP 2026).",
  path: "/inmobiliaria-cipoletti",
  keywords: [
    "inmobiliaria Cipolletti",
    "propiedades en Cipolletti",
    "casas en venta Cipolletti",
    "lotes en venta Cipolletti",
    "tasaciones Cipolletti",
    "Altum Cipolletti",
    "Alto Valle Río Negro",
  ],
});

const serviciosCipolletti = [
  {
    num: "01",
    titulo: "Residencias & Barrios Privados",
    descripcion:
      "Comercialización confidencial de casas de categoría, semipisos y lotes en barrios cerrados de Cipolletti con títulos verificados.",
  },
  {
    num: "02",
    titulo: "Gestión Patrimonial & Locaciones",
    descripcion:
      "Administración integral llave en mano con selección rigurosa de locatarios y resguardo contractual colegiado.",
  },
  {
    num: "03",
    titulo: "Tasaciones Periciales Oficiales",
    descripcion:
      "Dictamen técnico firmado por Estela Mari Rojas (Mat. 35 RP 2026) basado en comparables efectivos del Alto Valle rionegrino.",
  },
  {
    num: "04",
    titulo: "Desarrollos & Loteos Seleccionados",
    descripcion:
      "Representación de emprendimientos residenciales en las zonas de mayor consolidación urbana de Cipolletti.",
  },
];

const barrios = [
  "El Manzanar",
  "Los Tilos",
  "Rincón Lindo",
  "Las Viñas",
  "La Falda",
  "Centro",
  "Ferri",
  "Costa Norte",
];

export default function InmobiliariaCipollettiPage() {
  return (
    <main className="bg-[#070A10] text-[#F4EFE6] min-h-screen">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inmobiliaria Cipolletti", path: "/inmobiliaria-cipoletti" },
        ])}
      />

      {/* Hero */}
      <section className="relative pt-40 pb-24 lg:pb-32 overflow-hidden border-b border-white/[0.08]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(840px circle at 78% 12%, rgba(201,168,92,0.10), transparent 60%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 z-10">
          <nav
            className="flex items-center gap-2 mb-8 font-body text-[10px] tracking-[0.22em] uppercase"
            aria-label="Breadcrumb"
          >
            <Link
              href="/"
              className="text-[#F4EFE6]/40 hover:text-champagne transition-colors"
            >
              Inicio
            </Link>
            <span className="text-dorado/40">·</span>
            <span className="text-champagne">Cipolletti · Río Negro</span>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-dorado/75" />
            <span className="lux-eyebrow text-[10px] text-champagne">
              Alto Valle · Provincia de Río Negro
            </span>
          </div>

          <h1
            className="lux-display text-[#F4EFE6] mb-6 max-w-4xl"
            style={{ fontSize: "clamp(2.6rem, 5.5vw, 4.6rem)" }}
          >
            Inmobiliaria en{" "}
            <em className="rd-serif text-champagne">Cipolletti</em>
          </h1>

          <p className="font-body text-[#F4EFE6]/68 text-base sm:text-lg leading-relaxed max-w-2xl mb-10 font-light">
            <strong className="text-[#F4EFE6] font-medium">ALTUM SCI</strong> es
            la firma inmobiliaria boutique matriculada en{" "}
            <strong className="text-[#F4EFE6] font-medium">
              Cipolletti, Provincia de Río Negro
            </strong>{" "}
            (Martillera Estela Mari Rojas · Mat. 35 RP 2026), dedicada a
            residencias en barrios consolidados, desarrollos exclusivos y
            tasaciones oficiales con estricta confidencialidad.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="https://wa.me/5492996095742?text=Hola%20Estela%20(ALTUM%20SCI)%2C%20quisiera%20consultar%20por%20propiedades%20en%20Cipolletti%2C%20R%C3%ADo%20Negro."
              target="_blank"
              rel="noopener noreferrer"
              className="lux-btn !h-12 !pl-6 !pr-2"
            >
              <span className="rd-roll">
                <span>Consultar en Cipolletti</span>
                <span aria-hidden="true">Consultar en Cipolletti</span>
              </span>
              <span className="rd-btn__icon !w-8 !h-8 !bg-[#070A10] text-champagne">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </a>
            <Link
              href="/proyectos?ciudad=Cipolletti"
              className="inline-flex items-center justify-center rounded-full px-7 h-12 border border-white/15 text-[#F4EFE6]/85 font-body text-[10.5px] uppercase tracking-[0.2em] hover:border-champagne hover:text-champagne transition-colors"
            >
              Explorar Cartera en Cipolletti
            </Link>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <section className="py-24 bg-[#0A0E17]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3 mb-5">
            <span className="h-px w-8 bg-dorado/75" />
            <span className="lux-eyebrow text-[10px] text-champagne">
              Cobertura Integral
            </span>
          </div>
          <h2 className="lux-display text-3xl lg:text-5xl text-[#F4EFE6] mb-14">
            Servicios en{" "}
            <em className="rd-serif text-champagne">Cipolletti</em>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {serviciosCipolletti.map((s) => (
              <div
                key={s.titulo}
                className="p-8 lg:p-10 rounded-3xl lux-surface lux-surface-hover"
              >
                <span className="block font-display text-2xl text-champagne mb-4">
                  {s.num}
                </span>
                <h3 className="font-display text-[#F4EFE6] text-2xl mb-3">
                  {s.titulo}
                </h3>
                <p className="font-body text-[#F4EFE6]/62 text-sm leading-relaxed font-light">
                  {s.descripcion}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Barrios */}
      <section className="py-16 bg-[#070A10] border-y border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <h2 className="font-display text-[#F4EFE6] text-2xl sm:text-3xl mb-7">
            Principales sectores residenciales de Cipolletti
          </h2>
          <div className="flex flex-wrap gap-3">
            {barrios.map((b) => (
              <span
                key={b}
                className="font-body text-[10.5px] tracking-[0.2em] uppercase px-5 py-2.5 rounded-full border border-dorado/25 bg-white/[0.02] text-champagne"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-[#0A0E17] text-center">
        <div className="max-w-2xl mx-auto px-6 space-y-6">
          <h2 className="lux-display text-3xl lg:text-5xl text-[#F4EFE6]">
            ¿Desea tasar o vender su propiedad en{" "}
            <em className="rd-serif text-champagne">Cipolletti</em>?
          </h2>
          <p className="font-body text-[#F4EFE6]/60 text-sm sm:text-base font-light">
            Coordine una evaluación confidencial con la Martillera Estela Mari
            Rojas (Mat. 35 RP 2026).
          </p>
          <a
            href="https://wa.me/5492996095742?text=Hola%20Estela%20(ALTUM%20SCI)%2C%20solicito%20una%20tasaci%C3%B3n%20privada%20en%20Cipolletti."
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer inline-flex items-center justify-center rounded-full px-10 py-4 font-body text-[#070A10] text-[11px] font-semibold tracking-[0.22em] uppercase"
          >
            Solicitar Tasación Privada
          </a>
        </div>
      </section>
    </main>
  );
}
