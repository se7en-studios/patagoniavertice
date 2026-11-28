import Link from "next/link";
import { coverImage, galleryImages } from "@/lib/property-images";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin, ShieldCheck } from "lucide-react";
import { getPublicada, listSimilares } from "@/lib/db";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import FavoriteButton from "@/components/catalogo/FavoriteButton";
import ShareButton from "@/components/catalogo/ShareButton";
import PrintButton from "@/components/catalogo/PrintButton";
import WhatsAppLink from "@/components/catalogo/WhatsAppLink";
import PropiedadesSimilares, {
  type SimilarItem,
} from "@/components/catalogo/PropiedadesSimilares";

const SIMILARES_MAX = 3;

const PRINT_CSS = `
@media print {
  @page { margin: 14mm; }
  nav, footer, .fixed, .no-print { display: none !important; }
  .print-only { display: block !important; }
  .print-hero { height: 220px !important; }
  .sticky { position: static !important; }
  main, section { background: #fff !important; color: #0B111E !important; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  article, .print-avoid { break-inside: avoid; }
}
.print-only { display: none; }
`;

const tipoLabel: Record<string, string> = {
  venta: "Residencia",
  alquiler: "Locación",
  desarrollo: "Desarrollo",
  lote: "Lote Exclusivo",
  chacra: "Chacra & Campo",
};

const estadoLabel: Record<string, string> = {
  disponible: "Disponible",
  reservado: "Reservado",
  vendido: "Escriturado",
  en_construccion: "En Desarrollo",
};

interface PropiedadDetalle {
  id: string;
  titulo: string;
  barrio?: string;
  ciudad: string;
  tipo: string;
  estado: string;
  superficie_m2?: number;
  ambientes?: string;
  dormitorios?: number;
  banos?: number;
  imagenes: string[];
  descripcion: string;
  ubicacion?: string;
  caracteristicas?: string[];
}

async function fetchPropiedad(id: string): Promise<PropiedadDetalle | null> {
  try {
    const data = await getPublicada(id);
    if (data) return data as unknown as PropiedadDetalle;
  } catch {
    /* Firestore unavailable */
  }
  return null;
}

async function fetchSimilares(p: PropiedadDetalle): Promise<SimilarItem[]> {
  try {
    const data = await listSimilares(p as Parameters<typeof listSimilares>[0]);
    const score = (x: SimilarItem) =>
      (x.ciudad === p.ciudad ? 2 : 0) +
      (x.tipo === p.tipo ? 1 : 0) +
      (p.barrio && x.barrio === p.barrio ? 1 : 0);
    return ((data ?? []) as unknown as SimilarItem[])
      .sort((a, b) => score(b) - score(a))
      .slice(0, SIMILARES_MAX);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await fetchPropiedad(id);
  if (item) {
    return {
      title: `${item.titulo} · Río Negro`,
      description: item.descripcion.slice(0, 160),
    };
  }
  return {
    title: "Propiedad en Río Negro",
    description: "Dossier de propiedad seleccionada en la Provincia de Río Negro.",
  };
}

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://altumsci.com.ar";

export default async function PropiedadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const propiedad = await fetchPropiedad(id);

  if (!propiedad) notFound();

  const similares = await fetchSimilares(propiedad);

  const cover = coverImage(propiedad.imagenes);
  const galeria = galleryImages(propiedad.imagenes, cover);
  const imagenes =
    propiedad.imagenes?.length ? propiedad.imagenes : [cover];

  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hola Estela (ALTUM SCI), solicito información detallada, valor privado y coordinación de visita para la propiedad: ${propiedad.titulo} (${propiedad.ciudad}, Provincia de Río Negro).`,
  )}`;

  const listingSchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: propiedad.titulo,
    description: propiedad.descripcion,
    url: `${siteUrl}/proyectos/${propiedad.id}`,
    image: imagenes.map((img) =>
      img.startsWith("http") ? img : `${siteUrl}${img}`,
    ),
    address: {
      "@type": "PostalAddress",
      addressLocality: propiedad.barrio || propiedad.ciudad,
      addressRegion: "Río Negro",
      addressCountry: "AR",
    },
    ...(propiedad.superficie_m2
      ? {
          floorSize: {
            "@type": "QuantitativeValue",
            value: propiedad.superficie_m2,
            unitCode: "MTK",
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Propiedades",
        item: `${siteUrl}/proyectos`,
      },
      { "@type": "ListItem", position: 3, name: propiedad.titulo },
    ],
  };

  return (
    <main className="bg-[#070A10] text-[#F4EFE6] min-h-screen">
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* ── Hero Fotográfico Cinematográfico ── */}
      <section className="print-hero relative h-[68vh] md:h-[78vh] bg-[#070A10] overflow-hidden">
        <Image
          src={cover}
          alt={propiedad.titulo}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070A10] via-[#070A10]/45 to-[#070A10]/40" />

        {/* Breadcrumb & Tipología */}
        <div className="absolute top-28 md:top-32 left-0 right-0 z-10">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="px-4 py-2 rounded-full bg-[#070A10]/75 backdrop-blur-xl border border-white/15 text-[#F4EFE6]/80 font-body text-[10px] tracking-[0.2em] uppercase"
            >
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <li>
                  <Link href="/" className="hover:text-champagne transition-colors">
                    Inicio
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    href="/proyectos"
                    className="hover:text-champagne transition-colors"
                  >
                    Propiedades
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li
                  aria-current="page"
                  className="text-champagne max-w-[40vw] truncate"
                >
                  {propiedad.titulo}
                </li>
              </ol>
            </nav>

            <span className="px-4 py-1.5 rounded-full bg-[#070A10]/75 backdrop-blur-xl border border-dorado/40 text-champagne font-body text-[10px] tracking-[0.22em] uppercase">
              {propiedad.tipo ? tipoLabel[propiedad.tipo] ?? propiedad.tipo : "Propiedad"}
            </span>
          </div>
        </div>

        {/* Título Inferior */}
        <div className="absolute bottom-12 left-0 right-0 z-10">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <div className="flex items-center gap-2.5 mb-3 font-body text-[11px] uppercase tracking-[0.22em] text-champagne">
              <MapPin className="w-3.5 h-3.5" />
              <span>{propiedad.ciudad}, Provincia de Río Negro</span>
              {propiedad.barrio && <span>· {propiedad.barrio}</span>}
            </div>
            <h1
              className="lux-display text-[#F4EFE6] max-w-4xl"
              style={{
                fontSize: "clamp(2.35rem, 4.8vw, 4.2rem)",
              }}
            >
              {propiedad.titulo}
            </h1>
          </div>
        </div>
      </section>

      {/* ── Contenido Principal ── */}
      <section className="py-16 lg:py-24 bg-[#0A0E17]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Izquierda: Specs, Descripción & Galería */}
            <div className="lg:col-span-8 space-y-12">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 sm:p-7 rounded-3xl lux-surface text-center">
                {propiedad.superficie_m2 && (
                  <div className="space-y-1.5">
                    <span className="font-body text-[#F4EFE6]/45 text-[9.5px] uppercase tracking-[0.22em] block">
                      Superficie
                    </span>
                    <span className="font-display text-[#F4EFE6] text-2xl">
                      {propiedad.superficie_m2.toLocaleString("es-AR")} m²
                    </span>
                  </div>
                )}
                {propiedad.dormitorios && (
                  <div className="space-y-1.5">
                    <span className="font-body text-[#F4EFE6]/45 text-[9.5px] uppercase tracking-[0.22em] block">
                      Dormitorios
                    </span>
                    <span className="font-display text-[#F4EFE6] text-2xl">
                      {propiedad.dormitorios}
                    </span>
                  </div>
                )}
                {propiedad.banos && (
                  <div className="space-y-1.5">
                    <span className="font-body text-[#F4EFE6]/45 text-[9.5px] uppercase tracking-[0.22em] block">
                      Baños
                    </span>
                    <span className="font-display text-[#F4EFE6] text-2xl">
                      {propiedad.banos}
                    </span>
                  </div>
                )}
                <div className="space-y-1.5">
                  <span className="font-body text-[#F4EFE6]/45 text-[9.5px] uppercase tracking-[0.22em] block">
                    Estado
                  </span>
                  <span className="font-display italic text-champagne text-xl">
                    {propiedad.estado
                      ? estadoLabel[propiedad.estado] ?? propiedad.estado
                      : "Disponible"}
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-dorado/75" />
                  <span className="lux-eyebrow text-[10px] text-champagne">
                    Memoria Descriptiva
                  </span>
                </div>
                <h2 className="font-display text-[#F4EFE6] text-3xl lg:text-4xl">
                  Acerca de la propiedad
                </h2>
                <div className="font-body text-[#F4EFE6]/70 text-sm lg:text-base leading-relaxed whitespace-pre-line font-light space-y-4">
                  {propiedad.descripcion}
                </div>
              </div>

              {propiedad.caracteristicas &&
                propiedad.caracteristicas.length > 0 && (
                  <div className="space-y-6 pt-8 border-t border-white/[0.08]">
                    <h3 className="font-display text-[#F4EFE6] text-2xl lg:text-3xl">
                      Atributos &amp; Prestaciones
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {propiedad.caracteristicas.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 p-4 rounded-2xl lux-surface text-xs font-body text-[#F4EFE6]/82"
                        >
                          <span className="text-champagne">✦</span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {galeria.length > 0 && (
                <div className="space-y-6 pt-8 border-t border-white/[0.08]">
                  <h3 className="font-display text-[#F4EFE6] text-2xl lg:text-3xl">
                    Galería Fotográfica
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {galeria.map((img, i) => (
                      <div
                        key={i}
                        className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/10"
                      >
                        <Image
                          src={img}
                          alt={`${propiedad.titulo} — vista ${i + 2}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover hover:scale-105 transition-transform duration-1000 ease-out"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Derecha: Tarjeta Privada Sticky (sin precios públicos) */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 space-y-6">
                <div className="p-8 rounded-3xl lux-surface space-y-6">
                  <div className="border-b border-white/[0.08] pb-6">
                    <span className="lux-eyebrow text-[9.5px] text-champagne block mb-2">
                      Condición Comercial
                    </span>
                    <div className="font-display italic text-3xl lg:text-4xl text-[#F4EFE6]">
                      Valor privado
                    </div>
                    <p className="font-body text-[#F4EFE6]/55 text-xs mt-2.5 leading-relaxed font-light">
                      Por política de confidencialidad, el valor y las
                      condiciones de negociación se informan de manera directa.
                    </p>
                    {propiedad.ubicacion && (
                      <p className="font-body text-champagne/85 text-xs mt-4 inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{propiedad.ubicacion}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <WhatsAppLink
                      href={waLink}
                      origen="ficha"
                      className="btn-shimmer w-full inline-flex items-center justify-center gap-3 py-4 px-6 rounded-full text-[#070A10] font-body text-[11px] font-semibold tracking-[0.2em] uppercase text-center"
                    >
                      <span>Consultar Valor Privado</span>
                      <span aria-hidden="true">→</span>
                    </WhatsAppLink>

                    <Link
                      href={`/contacto?propiedad=${encodeURIComponent(propiedad.titulo)}`}
                      className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-full border border-white/15 text-[#F4EFE6]/85 font-body text-[10.5px] tracking-[0.2em] uppercase hover:border-champagne hover:text-champagne transition-colors text-center"
                    >
                      Coordinar Visita Privada
                    </Link>
                  </div>

                  <div className="no-print grid grid-cols-2 gap-2.5 pt-2">
                    <FavoriteButton
                      id={propiedad.id}
                      titulo={propiedad.titulo}
                      showLabel
                      className="py-2.5 px-3 rounded-xl border border-white/12 text-[#F4EFE6]/75 font-body text-[10px] tracking-[0.16em] uppercase hover:border-champagne hover:text-champagne transition-colors"
                    />
                    <ShareButton
                      titulo={propiedad.titulo}
                      className="py-2.5 px-3 rounded-xl border border-white/12 text-[#F4EFE6]/75 font-body text-[10px] tracking-[0.16em] uppercase hover:border-champagne hover:text-champagne transition-colors"
                    />
                    <PrintButton className="col-span-2 py-2.5 px-3 rounded-xl border border-white/12 text-[#F4EFE6]/75 font-body text-[10px] tracking-[0.16em] uppercase hover:border-champagne hover:text-champagne transition-colors" />
                  </div>

                  <div className="pt-5 border-t border-white/[0.08] text-center space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 font-body text-[#F4EFE6]/45 text-[9.5px] tracking-[0.2em] uppercase">
                      <ShieldCheck className="w-3.5 h-3.5 text-champagne" />
                      Supervisión Colegiada
                    </span>
                    <p className="font-display text-base text-champagne">
                      Estela Mari Rojas · Mat. 35 RP 2026
                    </p>
                    <p className="font-body text-[#F4EFE6]/40 text-[10.5px]">
                      Colegio de Martilleros de Río Negro (IV Circ.)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PropiedadesSimilares items={similares} />

      <p className="print-only px-6 py-4 font-body text-xs text-tierra/70">
        Dossier confidencial generado desde {siteUrl}/proyectos/{propiedad.id} ·
        ALTUM SCI · Provincia de Río Negro · WhatsApp +{WHATSAPP_NUMBER}
      </p>
    </main>
  );
}
