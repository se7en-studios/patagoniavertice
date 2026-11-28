import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GUIAS_SEO } from "@/lib/guias-seo";
import { pageMeta, breadcrumbJsonLd, siteUrl, siteName } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Informes & Guías Patrimoniales en Río Negro",
  description:
    "Análisis territoriales, protocolos notariales para compra a distancia y criterios de tasación oficial en la Provincia de Río Negro por Estela Mari Rojas (Mat. 35 RP 2026).",
  path: "/guias",
  keywords: [
    "guias inmobiliarias rio negro",
    "tasacion oficial rio negro",
    "comprar propiedad cipolletti bariloche",
  ],
});

export default function GuiasIndexPage() {
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Informes & Guías Patrimoniales — ALTUM SCI Río Negro",
    description:
      "Publicaciones técnicas sobre el mercado inmobiliario de la Provincia de Río Negro supervisadas por Estela Mari Rojas (Mat. 35 RP 2026).",
    url: `${siteUrl}/guias`,
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: siteUrl,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: GUIAS_SEO.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${siteUrl}/guias/${g.slug}`,
        name: g.titulo,
      })),
    },
  };

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Informes & Guías", path: "/guias" },
  ]);

  return (
    <main className="min-h-screen bg-[#070A10] text-[#F4EFE6] pt-36 pb-24">
      <JsonLd data={collectionSchema} />
      <JsonLd data={breadcrumbs} />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <header className="max-w-4xl mb-16">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-dorado/75" />
            <span className="lux-eyebrow text-[10px] text-champagne">
              Publicaciones &amp; Criterio Patrimonial · Río Negro
            </span>
          </div>

          <h1
            className="lux-display text-[#F4EFE6] mb-6"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.4rem)" }}
          >
            Informes &amp; guías para operar en{" "}
            <em className="rd-serif text-champagne">Río Negro.</em>
          </h1>

          <p className="font-body text-[#F4EFE6]/65 text-base sm:text-lg leading-relaxed font-light">
            Publicaciones elaboradas por la Martillera y Corredora Pública
            Colegiada{" "}
            <strong className="text-[#F4EFE6] font-medium">
              Estela Mari Rojas
            </strong>{" "}
            (Mat. 35 RP 2026) sobre selección territorial, tasación oficial y
            respaldo notarial en la Provincia de Río Negro.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {GUIAS_SEO.map((guia, idx) => (
            <article
              key={guia.slug}
              className="group rounded-3xl lux-surface lux-surface-hover p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="font-body text-[9.5px] uppercase tracking-[0.2em] text-champagne">
                    0{idx + 1} · {guia.tipo}
                  </span>
                  <span className="font-body text-[10px] text-[#F4EFE6]/45">
                    {guia.tiempoLectura}
                  </span>
                </div>

                <h2 className="font-display text-2xl text-[#F4EFE6] group-hover:text-champagne transition-colors leading-snug mb-4">
                  <Link href={`/guias/${guia.slug}`}>{guia.titulo}</Link>
                </h2>

                <p className="font-body text-[#F4EFE6]/60 text-sm leading-relaxed mb-6 line-clamp-4 font-light">
                  {guia.respuestaDirecta}
                </p>
              </div>

              <div className="pt-5 border-t border-white/[0.08] flex items-center justify-between">
                <span className="font-body text-[10px] uppercase tracking-[0.18em] text-[#F4EFE6]/40">
                  Mat. 35 RP 2026
                </span>
                <Link
                  href={`/guias/${guia.slug}`}
                  className="font-body text-[10px] uppercase tracking-[0.2em] text-champagne group-hover:text-[#F4EFE6] inline-flex items-center gap-1 transition-colors"
                >
                  <span>Leer informe</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 rounded-3xl lux-surface p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="lux-eyebrow text-champagne text-[10px] block mb-2">
              Asesoría Directa · Provincia de Río Negro
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-[#F4EFE6] mb-2">
              ¿Desea evaluar una operación o tasar su inmueble en Río Negro?
            </h2>
            <p className="font-body text-[#F4EFE6]/60 text-sm font-light">
              Coordine una entrevista confidencial directamente con Estela Mari
              Rojas.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/#sec-tasador" className="lux-btn !h-12 !pl-6 !pr-2">
              <span className="rd-roll">
                <span>Solicitar Tasación</span>
                <span aria-hidden="true">Solicitar Tasación</span>
              </span>
              <span className="rd-btn__icon !w-8 !h-8 !bg-[#070A10] text-champagne">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
            <Link
              href="/proyectos"
              className="inline-flex items-center justify-center rounded-full border border-white/15 px-6 h-12 font-body text-[10.5px] uppercase tracking-[0.2em] text-[#F4EFE6] hover:border-champagne hover:text-champagne transition-colors"
            >
              Ver Cartera
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
