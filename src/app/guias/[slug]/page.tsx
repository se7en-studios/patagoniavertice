import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { GUIAS_SEO, getGuiaBySlug } from "@/lib/guias-seo";
import { pageMeta, breadcrumbJsonLd, siteUrl, siteName } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { WHATSAPP_NUMBER } from "@/lib/constants";

export function generateStaticParams() {
  return GUIAS_SEO.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guia = getGuiaBySlug(slug);
  if (!guia) {
    return { title: "Informe Inmobiliario" };
  }
  return pageMeta({
    title: guia.titulo,
    description: guia.respuestaDirecta.slice(0, 160),
    path: `/guias/${guia.slug}`,
    keywords: guia.keywords,
  });
}

export default async function GuiaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guia = getGuiaBySlug(slug);
  if (!guia) notFound();

  const otrasGuias = GUIAS_SEO.filter((g) => g.slug !== guia.slug).slice(0, 2);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guia.titulo,
    description: guia.respuestaDirecta,
    datePublished: guia.fechaPublicacion,
    dateModified: guia.fechaActualizacion,
    author: {
      "@type": "Person",
      name: "Estela Mari Rojas",
      jobTitle: "Martillera y Corredora Pública Colegiada (Mat. 35 RP 2026)",
      url: `${siteUrl}/nosotros`,
    },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/favicon-altum.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/guias/${guia.slug}`,
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guia.faqs.map((f) => ({
      "@type": "Question",
      name: f.pregunta,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.respuesta,
      },
    })),
  };

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Informes & Guías", path: "/guias" },
    { name: guia.titulo, path: `/guias/${guia.slug}` },
  ]);

  return (
    <main className="min-h-screen bg-[#070A10] text-[#F4EFE6] pt-36 pb-24">
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbs} />

      <article className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="font-body text-[10px] uppercase tracking-[0.22em] text-[#F4EFE6]/45 mb-8 flex flex-wrap items-center gap-2"
        >
          <Link href="/" className="hover:text-champagne transition-colors">
            Inicio
          </Link>
          <span>/</span>
          <Link href="/guias" className="hover:text-champagne transition-colors">
            Informes
          </Link>
          <span>/</span>
          <span className="text-champagne">{guia.tipo}</span>
        </nav>

        <header className="mb-10">
          <div className="flex flex-wrap items-center gap-4 mb-5">
            <span className="lux-eyebrow text-[10px] text-champagne">
              {guia.tipo}
            </span>
            <span className="font-body text-[10.5px] text-[#F4EFE6]/45">
              Actualizado: {guia.fechaActualizacion} · {guia.tiempoLectura}
            </span>
          </div>

          <h1
            className="lux-display text-[#F4EFE6] mb-5"
            style={{ fontSize: "clamp(2.1rem, 4.2vw, 3.4rem)" }}
          >
            {guia.titulo}
          </h1>

          <p className="font-body text-[#F4EFE6]/62 text-base sm:text-lg leading-relaxed font-light">
            {guia.subtitulo}
          </p>
        </header>

        <section
          aria-label="Síntesis ejecutiva"
          className="rounded-3xl lux-surface p-7 sm:p-9 border-l-2 border-champagne mb-12"
        >
          <div className="lux-eyebrow text-[10px] text-champagne mb-3">
            ✦ Síntesis Ejecutiva
          </div>
          <p className="font-body text-[#F4EFE6]/88 text-base sm:text-[17px] leading-relaxed font-light">
            {guia.respuestaDirecta}
          </p>
        </section>

        {guia.tablaComparativa && guia.tablaHeaders && (
          <section className="mb-12 overflow-hidden rounded-3xl lux-surface">
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <h2 className="font-display text-xl text-[#F4EFE6]">
                Cuadro Comparativo · Provincia de Río Negro
              </h2>
              <span className="font-body text-[10px] uppercase tracking-[0.2em] text-champagne">
                ALTUM SCI · Mat. 35 RP
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.02] font-body text-[10px] uppercase tracking-[0.2em] text-champagne/80">
                    <th className="p-4">Criterio</th>
                    <th className="p-4">{guia.tablaHeaders.colA}</th>
                    <th className="p-4">{guia.tablaHeaders.colB}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] font-body text-sm">
                  {guia.tablaComparativa.map((fila) => (
                    <tr key={fila.criterio}>
                      <td className="p-4 font-medium text-[#F4EFE6]">
                        {fila.criterio}
                      </td>
                      <td className="p-4 text-[#F4EFE6]/72 font-light">
                        {fila.opcionA}
                      </td>
                      <td className="p-4 text-[#F4EFE6]/72 font-light">
                        {fila.opcionB}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <div className="space-y-10 mb-14">
          {guia.secciones.map((sec) => (
            <section key={sec.titulo} className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl text-[#F4EFE6]">
                {sec.titulo}
              </h2>
              {sec.contenido.map((p, idx) => (
                <p
                  key={idx}
                  className="font-body text-[#F4EFE6]/68 text-sm sm:text-base leading-relaxed font-light"
                >
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {guia.faqs.length > 0 && (
          <section className="mb-14 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl text-[#F4EFE6]">
              Preguntas clave
            </h2>
            {guia.faqs.map((f) => (
              <div key={f.pregunta} className="p-6 rounded-2xl lux-surface">
                <h3 className="font-display text-xl text-champagne mb-2">
                  {f.pregunta}
                </h3>
                <p className="font-body text-sm text-[#F4EFE6]/68 leading-relaxed font-light">
                  {f.respuesta}
                </p>
              </div>
            ))}
          </section>
        )}

        <div className="rounded-3xl lux-surface p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-14">
          <div>
            <span className="lux-eyebrow text-[10px] text-champagne block mb-1.5">
              Estela Mari Rojas · Mat. 35 RP 2026
            </span>
            <p className="font-display text-2xl text-[#F4EFE6]">
              {guia.ctaTexto}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href={guia.ctaHref} className="lux-btn !h-11 !pl-5 !pr-2">
              <span className="rd-roll">
                <span>Coordinar</span>
                <span aria-hidden="true">Coordinar</span>
              </span>
              <span className="rd-btn__icon !w-7 !h-7 !bg-[#070A10] text-champagne">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Hola Estela (ALTUM SCI), leí el informe "${guia.titulo}" y quisiera hacer una consulta privada.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-white/15 px-5 h-11 font-body text-[10px] uppercase tracking-[0.2em] text-[#F4EFE6] hover:border-champagne hover:text-champagne transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>

        {otrasGuias.length > 0 && (
          <section className="pt-10 border-t border-white/[0.08]">
            <h2 className="font-display text-2xl text-[#F4EFE6] mb-6">
              Otros informes en Río Negro
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {otrasGuias.map((g) => (
                <Link
                  key={g.slug}
                  href={`/guias/${g.slug}`}
                  className="p-6 rounded-2xl lux-surface lux-surface-hover block"
                >
                  <span className="font-body text-[9.5px] uppercase tracking-[0.2em] text-champagne block mb-2">
                    {g.tipo}
                  </span>
                  <h3 className="font-display text-xl text-[#F4EFE6] leading-snug">
                    {g.titulo}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
