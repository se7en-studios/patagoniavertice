import type { Metadata } from "next";
import { pageMeta, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = pageMeta({
  title: "Inmobiliaria en Catriel | Propiedades & Activos en Río Negro",
  description:
    "Asesoría inmobiliaria confidencial en Catriel, Provincia de Río Negro. Residencias, inmuebles corporativos y tasaciones oficiales (Mat. 35 RP 2026).",
  path: "/inmobiliaria-catriel",
  keywords: [
    "inmobiliaria Catriel",
    "propiedades en Catriel",
    "casas en venta Catriel",
    "tasaciones Catriel Río Negro",
    "Altum Catriel",
  ],
});

const serviciosCatriel = [
  {
    num: "01",
    titulo: "Propiedades Residenciales",
    descripcion:
      "Casas familiares, unidades ejecutivas y lotes en los sectores consolidados de Catriel, Provincia de Río Negro.",
  },
  {
    num: "02",
    titulo: "Locaciones Corporativas",
    descripcion:
      "Estructuración y administración integral de contratos para empresas y ejecutivos con respaldo notarial colegiado.",
  },
  {
    num: "03",
    titulo: "Inmuebles Comerciales & Fracciones",
    descripcion:
      "Bases operativas, locales y fracciones estratégicas sobre los principales accesos del norte rionegrino.",
  },
  {
    num: "04",
    titulo: "Tasaciones Oficiales",
    descripcion:
      "Valuación técnica oficial firmada por Estela Mari Rojas (Mat. 35 RP 2026) con validez notarial y bancaria.",
  },
];

export default function InmobiliariaCatrielPage() {
  return (
    <main className="bg-[#070A10] text-[#F4EFE6] min-h-screen">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inmobiliaria Catriel", path: "/inmobiliaria-catriel" },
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
            <span className="text-champagne">Catriel · Río Negro</span>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-dorado/75" />
            <span className="lux-eyebrow text-[10px] text-champagne">
              Norte Rionegrino · Provincia de Río Negro
            </span>
          </div>

          <h1
            className="lux-display text-[#F4EFE6] mb-6 max-w-4xl"
            style={{ fontSize: "clamp(2.6rem, 5.5vw, 4.6rem)" }}
          >
            Inmobiliaria en{" "}
            <em className="rd-serif text-champagne">Catriel</em>
          </h1>

          <p className="font-body text-[#F4EFE6]/68 text-base sm:text-lg leading-relaxed max-w-2xl mb-10 font-light">
            <strong className="text-[#F4EFE6] font-medium">ALTUM SCI</strong>{" "}
            brinda representación inmobiliaria confidencial en{" "}
            <strong className="text-[#F4EFE6] font-medium">
              Catriel, Provincia de Río Negro
            </strong>
            : residencias, activos corporativos y tasaciones periciales bajo
            supervisión directa de la Martillera Estela Mari Rojas (Mat. 35 RP
            2026).
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="https://wa.me/5492996095742?text=Hola%20Estela%20(ALTUM%20SCI)%2C%20quisiera%20consultar%20por%20propiedades%20en%20Catriel%2C%20R%C3%ADo%20Negro."
              target="_blank"
              rel="noopener noreferrer"
              className="lux-btn !h-12 !pl-6 !pr-2"
            >
              <span className="rd-roll">
                <span>Consultar en Catriel</span>
                <span aria-hidden="true">Consultar en Catriel</span>
              </span>
              <span className="rd-btn__icon !w-8 !h-8 !bg-[#070A10] text-champagne">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </a>
            <Link
              href="/proyectos?ciudad=Catriel"
              className="inline-flex items-center justify-center rounded-full px-7 h-12 border border-white/15 text-[#F4EFE6]/85 font-body text-[10.5px] uppercase tracking-[0.2em] hover:border-champagne hover:text-champagne transition-colors"
            >
              Ver Cartera en Catriel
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
              Soluciones Patrimoniales
            </span>
          </div>
          <h2 className="lux-display text-3xl lg:text-5xl text-[#F4EFE6] mb-14">
            Servicios en{" "}
            <em className="rd-serif text-champagne">Catriel</em>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {serviciosCatriel.map((s) => (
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

      {/* CTA */}
      <section className="py-24 bg-[#070A10] border-t border-white/[0.08] text-center">
        <div className="max-w-2xl mx-auto px-6 space-y-6">
          <h2 className="lux-display text-3xl lg:text-5xl text-[#F4EFE6]">
            ¿Desea tasar o representar una propiedad en{" "}
            <em className="rd-serif text-champagne">Catriel</em>?
          </h2>
          <p className="font-body text-[#F4EFE6]/60 text-sm sm:text-base font-light">
            Evaluación confidencial con la Martillera Estela Mari Rojas (Mat. 35
            RP 2026).
          </p>
          <a
            href="https://wa.me/5492996095742?text=Hola%20Estela%20(ALTUM%20SCI)%2C%20solicito%20tasaci%C3%B3n%20en%20Catriel."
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
