import { listPublicadas } from "@/lib/db";
import { Suspense } from "react";
import CatalogoInteractivo, {
  ItemPropiedad,
} from "@/components/marketing/CatalogoInteractivo";
import GuiaInversion from "@/components/marketing/GuiaInversion";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, siteUrl } from "@/lib/seo";

export const metadata = {
  title: "Cartera de Propiedades en Río Negro | ALTUM SCI",
  description:
    "Propiedades seleccionadas en la Provincia de Río Negro: residencias, lotes exclusivos y chacras en Cipolletti, San Carlos de Bariloche, General Roca y Catriel. Valores privados bajo consulta directa.",
};

export const revalidate = 60;

export default async function ProyectosPage() {
  let propiedades: ItemPropiedad[] = [];

  try {
    propiedades = (await listPublicadas()) as unknown as ItemPropiedad[];
  } catch {
    /* Firestore no disponible */
  }

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Cartera de Propiedades en Río Negro — ALTUM SCI",
    numberOfItems: propiedades.length,
    itemListElement: propiedades.slice(0, 24).map((p, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/proyectos/${p.id}`,
      name: p.titulo,
    })),
  };

  return (
    <main className="bg-[#F7F4EE] text-[#161513] min-h-screen">
      <JsonLd data={breadcrumbJsonLd([{ name: "Propiedades", path: "/proyectos" }])} />
      {propiedades.length > 0 && <JsonLd data={itemListSchema} />}
      {/* ── Hero Editorial Claro ─────────────────── */}
      <section className="relative pt-36 pb-20 bg-[#F7F4EE] text-[#161513] border-b border-[#161513]/[0.09] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(840px circle at 80% 10%, rgba(154,120,60,0.09), transparent 60%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              Cartera Exclusiva · Provincia de Río Negro
            </span>
          </div>

          <h1
            className="lux-display text-[#161513] mb-6 max-w-4xl"
            style={{
              fontSize: "clamp(2.5rem, 5.2vw, 4.4rem)",
            }}
          >
            Propiedades seleccionadas en{" "}
            <em className="rd-serif text-[#9A783C]">Río Negro.</em>
          </h1>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-6 border-t border-[#161513]/[0.09]">
            <p className="font-body text-[#4E4A43] text-sm lg:text-base max-w-2xl leading-relaxed font-normal">
              Cada inmueble de nuestra cartera es auditado jurídicamente por la
              dirección de{" "}
              <strong className="text-[#161513] font-medium">ALTUM SCI</strong>.
              Por política de discreción patrimonial, los valores se informan
              exclusivamente bajo consulta directa.
            </p>
            <span className="lux-eyebrow text-[10px] text-[#9A783C] shrink-0">
              Estela Mari Rojas · Mat. 35 RP 2026
            </span>
          </div>
        </div>
      </section>

      {/* ── Catálogo con Filtros Reactivos (solo propiedades del Admin) ── */}
      <section className="py-14 lg:py-20 bg-[#EFEAE0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <Suspense
            fallback={
              <div className="py-24 text-center font-body text-[#5E584F]">
                Cargando cartera privada...
              </div>
            }
          >
            <CatalogoInteractivo propiedadesIniciales={propiedades} />
          </Suspense>
        </div>
      </section>

      {/* ── Dossier de Inversión en Río Negro ── */}
      <GuiaInversion />
    </main>
  );
}
