import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import LocalidadLanding from "@/components/marketing/LocalidadLanding";

export const metadata: Metadata = pageMeta({
  title:
    "Inmobiliaria en Bariloche | Residencias y Lotes Exclusivos en Río Negro",
  description:
    "Residencias con vista al Lago Nahuel Huapi, lotes exclusivos y tasaciones periciales en San Carlos de Bariloche, Río Negro. Dirección directa de Estela Mari Rojas (Mat. 35 RP 2026).",
  path: "/inmobiliaria-bariloche",
  keywords: [
    "inmobiliaria Bariloche",
    "propiedades en Bariloche",
    "casas en venta Bariloche",
    "lotes en Bariloche",
    "tasaciones Bariloche",
    "Altum Bariloche",
    "Cordillera Río Negro",
  ],
});

export default function InmobiliariaBarilochePage() {
  return (
    <LocalidadLanding
      path="/inmobiliaria-bariloche"
      ciudad="San Carlos de Bariloche"
      zonaQuery="Bariloche"
      regionLabel="Cordillera · Provincia de Río Negro"
      breadcrumbLabel="Bariloche · Río Negro"
      intro="ALTUM SCI opera en San Carlos de Bariloche bajo la dirección directa de Estela Mari Rojas (Martillera Pública Colegiada, Mat. 35 RP 2026), acompañando operaciones confidenciales de residencias de montaña, lotes con vista al lago y activos turísticos con respaldo jurídico integral."
      servicios={[
        {
          num: "01",
          titulo: "Residencias de Montaña & Costa de Lago",
          descripcion:
            "Comercialización privada de casas de autor, residencias con vista al Nahuel Huapi y propiedades off-market en enclaves consolidados.",
        },
        {
          num: "02",
          titulo: "Fracciones & Lotes Exclusivos",
          descripcion:
            "Selección de terrenos con factibilidad verificada, orientación solar y análisis urbanístico acorde a la normativa municipal de Bariloche.",
        },
        {
          num: "03",
          titulo: "Tasaciones Periciales Oficiales",
          descripcion:
            "Valuaciones firmadas por Martillera Colegiada de Río Negro con comparables reales de escritura para sucesiones, empresas y ventas privadas.",
        },
        {
          num: "04",
          titulo: "Operaciones a Distancia",
          descripcion:
            "Asesoramiento llave en mano para inversores nacionales e internacionales: auditoría dominial, escribanía local y recorridas guiadas en vivo.",
        },
      ]}
      barriosTitulo="Enclaves que cubrimos en Bariloche"
      barrios={[
        "Av. Bustillo",
        "Península San Pedro",
        "Llao Llao",
        "Arelauquen",
        "Melipal",
        "Playa Bonita",
        "Cerro Otto",
        "Las Cartas",
        "Villa Catedral",
      ]}
      ctaTitulo="Operá en Bariloche con reserva y respaldo colegiado"
      ctaTexto="Cada valor y condición se informa en privado. Coordiná una reunión confidencial para revisar propiedades disponibles o tasar tu inmueble en la Cordillera."
      waMensaje="Hola Estela (ALTUM SCI), quisiera consultar de manera privada por propiedades o tasaciones en San Carlos de Bariloche, Río Negro."
    />
  );
}
