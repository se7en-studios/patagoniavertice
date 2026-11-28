import type { Metadata } from "next";
import { pageMeta, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = pageMeta({
  title: "Propiedades en la Provincia de Río Negro | ALTUM SCI",
  description:
    "Residencias exclusivas, lotes seleccionados y chacras en Cipolletti, San Carlos de Bariloche, General Roca, Catriel y Viedma. Valores privados bajo consulta directa.",
  path: "/propiedades-rio-negro",
  keywords: [
    "propiedades Río Negro",
    "inmobiliaria de lujo Río Negro",
    "casas en venta Río Negro",
    "Bariloche propiedades",
    "Cipolletti residencias",
    "General Roca chacras",
    "Catriel propiedades",
  ],
});

const ciudades = [
  {
    nombre: "Cipolletti",
    descripcion:
      "Enclave residencial de referencia en el Alto Valle rionegrino, con barrios cerrados y arquitectura contemporánea.",
    link: "/inmobiliaria-cipoletti",
    etiqueta: "Alto Valle",
  },
  {
    nombre: "San Carlos de Bariloche",
    descripcion:
      "Residencias de montaña, vistas panorámicas y refugios exclusivos en la cordillera de Río Negro.",
    link: "/proyectos?ciudad=San+Carlos+de+Bariloche",
    etiqueta: "Cordillera",
  },
  {
    nombre: "General Roca",
    descripcion:
      "Chacras parquizadas, fincas de descanso y loteos residenciales consolidados en el corazón del Valle.",
    link: "/proyectos?ciudad=General+Roca",
    etiqueta: "Alto Valle",
  },
  {
    nombre: "Catriel",
    descripcion:
      "Activos residenciales, corporativos y fracciones estratégicas en el polo norte de la provincia.",
    link: "/inmobiliaria-catriel",
    etiqueta: "Norte Rionegrino",
  },
  {
    nombre: "Viedma & Las Grutas",
    descripcion:
      "Propiedades seleccionadas en la capital provincial y el corredor costero atlántico rionegrino.",
    link: "/proyectos?ciudad=Viedma",
    etiqueta: "Costa Atlántica",
  },
  {
    nombre: "Chacras & Campos",
    descripcion:
      "Propiedades rurales de categoría y tierras productivas en toda la Provincia de Río Negro.",
    link: "/proyectos?tipo=chacra",
    etiqueta: "Patrimonio Rural",
  },
];

const tiposPropiedad = [
  {
    num: "01",
    tipo: "Residencias de Categoría",
    descripcion:
      "Viviendas exclusivas en barrios privados y entornos consolidados de Río Negro.",
  },
  {
    num: "02",
    tipo: "Departamentos & Semipisos",
    descripcion:
      "Unidades seleccionadas en edificios de alta prestación y ubicación estratégica.",
  },
  {
    num: "03",
    tipo: "Lotes & Desarrollos",
    descripcion:
      "Terrenos en urbanizaciones consolidadas con factibilidad verificada.",
  },
  {
    num: "04",
    tipo: "Chacras & Fincas",
    descripcion:
      "Propiedades rurales de descanso y fracciones productivas con privacidad absoluta.",
  },
  {
    num: "05",
    tipo: "Activos Comerciales",
    descripcion:
      "Espacios corporativos y fracciones estratégicas en centros urbanos rionegrinos.",
  },
  {
    num: "06",
    tipo: "Cartera Off-Market",
    descripcion:
      "Propiedades reservadas presentadas únicamente en entrevista confidencial.",
  },
];

export default function PropiedadesRioNegro() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Propiedades Río Negro", path: "/propiedades-rio-negro" },
        ])}
      />

      <main className="min-h-screen bg-[#070A10] text-[#F4EFE6]">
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
              className="flex items-center gap-2 mb-10 font-body text-[10px] tracking-[0.22em] uppercase"
              aria-label="Breadcrumb"
            >
              <Link
                href="/"
                className="text-[#F4EFE6]/40 hover:text-champagne transition-colors"
              >
                Inicio
              </Link>
              <span className="text-dorado/40">·</span>
              <span className="text-champagne">Provincia de Río Negro</span>
            </nav>

            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-8 bg-dorado/75" />
              <span className="lux-eyebrow text-[10px] text-champagne">
                Cobertura Exclusiva · Provincia de Río Negro
              </span>
            </div>

            <h1
              className="lux-display text-[#F4EFE6] mb-6"
              style={{ fontSize: "clamp(2.6rem, 5.5vw, 4.6rem)" }}
            >
              Propiedades en{" "}
              <em className="rd-serif text-champagne">Río Negro</em>
            </h1>

            <p className="font-body text-[#F4EFE6]/68 text-base sm:text-lg leading-relaxed max-w-2xl mb-10 font-light">
              <strong className="text-[#F4EFE6] font-medium">ALTUM SCI</strong>{" "}
              representa y tasa residencias, lotes y chacras exclusivamente en
              la{" "}
              <strong className="text-[#F4EFE6] font-medium">
                Provincia de Río Negro
              </strong>
              , con respaldo colegiado de la Martillera Estela Mari Rojas (Mat.
              35 RP 2026).
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="https://wa.me/5492996095742?text=Hola%20Estela%20(ALTUM%20SCI)%2C%20quisiera%20consultar%20por%20propiedades%20en%20la%20Provincia%20de%20R%C3%ADo%20Negro."
                target="_blank"
                rel="noopener noreferrer"
                className="lux-btn !h-12 !pl-6 !pr-2"
              >
                <span className="rd-roll">
                  <span>Consultar Cartera Privada</span>
                  <span aria-hidden="true">Consultar Cartera Privada</span>
                </span>
                <span className="rd-btn__icon !w-8 !h-8 !bg-[#070A10] text-champagne">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </a>
              <Link
                href="/proyectos"
                className="inline-flex items-center justify-center rounded-full px-7 h-12 border border-white/15 text-[#F4EFE6]/85 font-body text-[10.5px] uppercase tracking-[0.2em] hover:border-champagne hover:text-champagne transition-colors"
              >
                Explorar Propiedades
              </Link>
            </div>
          </div>
        </section>

        {/* Ciudades de Río Negro */}
        <section className="py-24 bg-[#0A0E17]">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <div className="flex items-center gap-3 mb-5">
              <span className="h-px w-8 bg-dorado/75" />
              <span className="lux-eyebrow text-[10px] text-champagne">
                Presencia Territorial
              </span>
            </div>
            <h2 className="lux-display text-3xl lg:text-5xl text-[#F4EFE6] mb-14">
              Localidades de{" "}
              <em className="rd-serif text-champagne">Río Negro</em>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ciudades.map((c) => (
                <Link
                  key={c.nombre}
                  href={c.link}
                  className="group p-7 rounded-3xl lux-surface lux-surface-hover flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <h3 className="font-display text-[#F4EFE6] text-2xl group-hover:text-champagne transition-colors">
                        {c.nombre}
                      </h3>
                      <span className="font-body text-[9.5px] tracking-[0.18em] uppercase px-3 py-1 rounded-full text-champagne border border-dorado/25 shrink-0">
                        {c.etiqueta}
                      </span>
                    </div>
                    <p className="font-body text-[#F4EFE6]/60 text-sm leading-relaxed mb-6 font-light">
                      {c.descripcion}
                    </p>
                  </div>
                  <span className="font-body text-[10px] tracking-[0.22em] uppercase text-champagne/80 group-hover:text-champagne transition-colors">
                    Explorar →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Tipologías */}
        <section className="py-24 bg-[#070A10] border-t border-white/[0.08]">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <h2 className="lux-display text-3xl lg:text-5xl text-[#F4EFE6] mb-14">
              Tipologías{" "}
              <em className="rd-serif text-champagne">seleccionadas</em>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tiposPropiedad.map((t) => (
                <div
                  key={t.tipo}
                  className="p-7 rounded-3xl lux-surface space-y-3"
                >
                  <span className="font-display text-xl text-champagne">
                    {t.num}
                  </span>
                  <h3 className="font-display text-[#F4EFE6] text-2xl">
                    {t.tipo}
                  </h3>
                  <p className="font-body text-[#F4EFE6]/60 text-sm leading-relaxed font-light">
                    {t.descripcion}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
