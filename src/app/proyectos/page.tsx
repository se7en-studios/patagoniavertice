import { listPublicadas } from "@/lib/db";
import { Suspense } from "react";
import CatalogoInteractivo, {
  ItemPropiedad,
} from "@/components/marketing/CatalogoInteractivo";
import GuiaInversion from "@/components/marketing/GuiaInversion";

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

  return (
    <main className="bg-[#070A10] text-[#F4EFE6] min-h-screen">
      {/* ── Hero Editorial Oscuro ─────────────────── */}
      <section className="relative pt-36 pb-20 bg-[#070A10] text-[#F4EFE6] border-b border-white/[0.08] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(840px circle at 80% 10%, rgba(201,168,92,0.10), transparent 60%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-dorado/75" />
            <span className="lux-eyebrow text-[10px] text-champagne">
              Cartera Exclusiva · Provincia de Río Negro
            </span>
          </div>

          <h1
            className="lux-display text-[#F4EFE6] mb-6 max-w-4xl"
            style={{
              fontSize: "clamp(2.5rem, 5.2vw, 4.4rem)",
            }}
          >
            Propiedades seleccionadas en{" "}
            <em className="rd-serif text-champagne">Río Negro.</em>
          </h1>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-6 border-t border-white/[0.08]">
            <p className="font-body text-[#F4EFE6]/65 text-sm lg:text-base max-w-2xl leading-relaxed font-light">
              Cada inmueble de nuestra cartera es auditado jurídicamente por la
              dirección de <strong className="text-[#F4EFE6] font-medium">ALTUM SCI</strong>.
              Por política de discreción patrimonial, los valores se informan
              exclusivamente bajo consulta directa.
            </p>
            <span className="lux-eyebrow text-[10px] text-champagne shrink-0">
              Estela Mari Rojas · Mat. 35 RP 2026
            </span>
          </div>
        </div>
      </section>

      {/* ── Catálogo con Filtros Reactivos (solo propiedades del Admin) ── */}
      <section className="py-14 lg:py-20 bg-[#0A0E17]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <Suspense
            fallback={
              <div className="py-24 text-center font-body text-[#F4EFE6]/50">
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
