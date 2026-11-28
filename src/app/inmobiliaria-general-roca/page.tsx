import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import LocalidadLanding from "@/components/marketing/LocalidadLanding";

export const metadata: Metadata = pageMeta({
  title:
    "Inmobiliaria en General Roca | Chacras, Residencias y Lotes en Río Negro",
  description:
    "Residencias, barrios cerrados, chacras productivas y tasaciones oficiales en General Roca, Alto Valle de Río Negro. Dirección directa de Estela Mari Rojas (Mat. 35 RP 2026).",
  path: "/inmobiliaria-general-roca",
  keywords: [
    "inmobiliaria General Roca",
    "propiedades en General Roca",
    "chacras en venta General Roca",
    "casas en venta General Roca",
    "tasaciones General Roca",
    "Alto Valle Río Negro",
  ],
});

export default function InmobiliariaGeneralRocaPage() {
  return (
    <LocalidadLanding
      path="/inmobiliaria-general-roca"
      ciudad="General Roca"
      zonaQuery="General Roca"
      regionLabel="Alto Valle · Provincia de Río Negro"
      breadcrumbLabel="General Roca · Río Negro"
      intro="Desde el corazón del Alto Valle rionegrino, ALTUM SCI acompaña operaciones residenciales, chacras productivas y desarrollos privados en General Roca con la firma colegiada de Estela Mari Rojas (Mat. 35 RP 2026) y estricto resguardo de privacidad."
      servicios={[
        {
          num: "01",
          titulo: "Residencias & Barrios Consolidados",
          descripcion:
            "Cartera curada de viviendas familiares, semipisos y terrenos en barrios privados y zonas residenciales de mayor demanda de General Roca.",
        },
        {
          num: "02",
          titulo: "Chacras & Activos Rurales",
          descripcion:
            "Asesoramiento en compraventa y valuación de chacras productivas, fracciones con derecho de riego y propiedades de fin de semana.",
        },
        {
          num: "03",
          titulo: "Tasaciones Oficiales & Peritajes",
          descripcion:
            "Informes técnicos con respaldo de matrícula provincial para operaciones privadas, particiones patrimoniales y garantías corporativas.",
        },
        {
          num: "04",
          titulo: "Gestión Patrimonial",
          descripcion:
            "Administración de contratos residenciales y comerciales con control de documentación, garantías y seguimiento personalizado.",
        },
      ]}
      barriosTitulo="Sectores que cubrimos en General Roca"
      barrios={[
        "Centro",
        "Los Olmos",
        "Stefenelli",
        "J. J. Gómez",
        "Paso Córdoba",
        "Zona Chacras",
        "Barrios Privados Ruta 22",
        "Villa Industrial",
      ]}
      ctaTitulo="Asesoramiento patrimonial en General Roca"
      ctaTexto="Consultanos por oportunidades reservadas en General Roca o solicitá una tasación pericial firmada por Martillera Colegiada de Río Negro."
      waMensaje="Hola Estela (ALTUM SCI), quisiera consultar de manera privada por propiedades o tasaciones en General Roca, Río Negro."
    />
  );
}
