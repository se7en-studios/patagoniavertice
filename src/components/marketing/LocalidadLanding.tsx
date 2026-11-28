import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { WHATSAPP_NUMBER } from "@/lib/constants";

export interface LocalidadServicio {
  num: string;
  titulo: string;
  descripcion: string;
}

export interface LocalidadLandingProps {
  path: string;
  ciudad: string;
  zonaQuery: string;
  regionLabel: string;
  breadcrumbLabel: string;
  intro: string;
  servicios: LocalidadServicio[];
  barriosTitulo: string;
  barrios: string[];
  ctaTitulo: string;
  ctaTexto: string;
  waMensaje: string;
}

export default function LocalidadLanding({
  path,
  ciudad,
  zonaQuery,
  regionLabel,
  breadcrumbLabel,
  intro,
  servicios,
  barriosTitulo,
  barrios,
  ctaTitulo,
  ctaTexto,
  waMensaje,
}: LocalidadLandingProps) {
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    waMensaje,
  )}`;

  return (
    <main className="bg-[#F7F4EE] text-[#161513] min-h-screen">
      <JsonLd
        data={breadcrumbJsonLd([{ name: `Inmobiliaria ${ciudad}`, path }])}
      />

      {/* Hero */}
      <section className="relative pt-40 pb-24 lg:pb-32 overflow-hidden bg-[#F7F4EE] border-b border-[#161513]/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(840px circle at 78% 12%, rgba(154,120,60,0.10), transparent 60%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 z-10">
          <nav
            className="flex items-center gap-2 mb-8 font-body text-[10px] tracking-[0.22em] uppercase"
            aria-label="Breadcrumb"
          >
            <Link
              href="/"
              className="text-[#5E584F] hover:text-bronce transition-colors"
            >
              Inicio
            </Link>
            <span className="text-bronce/60">·</span>
            <Link
              href="/propiedades-rio-negro"
              className="text-[#5E584F] hover:text-bronce transition-colors"
            >
              Río Negro
            </Link>
            <span className="text-bronce/60">·</span>
            <span className="text-bronce">{breadcrumbLabel}</span>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-bronce/70" />
            <span className="lux-eyebrow text-[10px] text-bronce">
              {regionLabel}
            </span>
          </div>

          <h1
            className="lux-display text-[#161513] mb-6 max-w-4xl"
            style={{ fontSize: "clamp(2.6rem, 5.5vw, 4.6rem)" }}
          >
            Inmobiliaria en{" "}
            <em className="rd-serif text-bronce">{ciudad}</em>
          </h1>

          <p className="font-body text-[#4E4A43] text-base sm:text-lg leading-relaxed max-w-2xl mb-10 font-light">
            {intro}
          </p>

          <div className="flex flex-wrap gap-3.5">
            <Link
              href={`/proyectos?zona=${encodeURIComponent(zonaQuery)}`}
              className="btn-shimmer-ink inline-flex items-center gap-2.5 px-7 py-4 rounded-full text-[#FCFBF8] font-body text-[11px] font-semibold tracking-[0.2em] uppercase"
            >
              <span>Ver cartera en {ciudad}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full border border-[#161513]/20 bg-[#FCFBF8] text-[#161513] font-body text-[11px] font-medium tracking-[0.2em] uppercase hover:border-bronce hover:text-bronce transition-colors"
            >
              <span>Consulta privada</span>
            </a>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <section className="py-24 bg-[#EFEAE0] border-b border-[#161513]/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3 mb-5">
            <span className="h-px w-8 bg-bronce/70" />
            <span className="lux-eyebrow text-[10px] text-bronce">
              Práctica Profesional Colegiada
            </span>
          </div>
          <h2 className="font-display text-[#161513] text-3xl sm:text-5xl mb-14 max-w-2xl">
            Servicios en <em className="italic text-bronce">{ciudad}</em>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {servicios.map((s) => (
              <article
                key={s.num}
                className="lux-surface rounded-3xl p-8 space-y-4"
              >
                <span className="font-body text-[10px] tracking-[0.28em] text-bronce uppercase">
                  {s.num}
                </span>
                <h3 className="font-display text-2xl text-[#161513]">
                  {s.titulo}
                </h3>
                <p className="font-body text-sm text-[#4E4A43] leading-relaxed font-light">
                  {s.descripcion}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Zonas & Enclaves */}
      <section className="py-20 bg-[#F7F4EE] border-b border-[#161513]/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <p className="lux-eyebrow text-[10px] text-bronce mb-4">
            Cobertura Territorial
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-[#161513] mb-8">
            {barriosTitulo}
          </h2>
          <div className="flex flex-wrap gap-3">
            {barrios.map((b) => (
              <span
                key={b}
                className="px-5 py-2.5 rounded-full border border-[#161513]/15 bg-[#FCFBF8] font-body text-xs text-[#4E4A43]"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-24 bg-[#EFEAE0]">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 text-center space-y-6">
          <span className="lux-eyebrow text-[10px] text-bronce">
            Dirección Titular · Mat. 35 RP 2026
          </span>
          <h2 className="font-display text-3xl sm:text-5xl text-[#161513]">
            {ctaTitulo}
          </h2>
          <p className="font-body text-sm sm:text-base text-[#4E4A43] max-w-xl mx-auto leading-relaxed font-light">
            {ctaTexto}
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-3.5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer-ink inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-[#FCFBF8] font-body text-[11px] font-semibold tracking-[0.2em] uppercase"
            >
              <span>Hablar con Estela</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <Link
              href="/contacto"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full border border-[#161513]/20 bg-[#FCFBF8] text-[#161513] font-body text-[11px] font-medium tracking-[0.2em] uppercase hover:border-bronce hover:text-bronce transition-colors"
            >
              <span>Solicitar tasación</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
