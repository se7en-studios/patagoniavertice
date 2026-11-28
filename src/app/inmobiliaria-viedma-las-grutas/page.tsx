import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import LocalidadLanding from "@/components/marketing/LocalidadLanding";

export const metadata: Metadata = pageMeta({
  title:
    "Inmobiliaria en Viedma y Las Grutas | Costa Atlántica de Río Negro",
  description:
    "Propiedades residenciales, lotes costeros, activos turísticos y tasaciones colegiadas en Viedma y Las Grutas, Provincia de Río Negro. ALTUM SCI (Mat. 35 RP 2026).",
  path: "/inmobiliaria-viedma-las-grutas",
  keywords: [
    "inmobiliaria Viedma",
    "inmobiliaria Las Grutas",
    "propiedades en Viedma",
    "propiedades en Las Grutas",
    "lotes Las Grutas",
    "Costa Atlántica Río Negro",
  ],
});

export default function InmobiliariaViedmaLasGrutasPage() {
  return (
    <LocalidadLanding
      path="/inmobiliaria-viedma-las-grutas"
      ciudad="Viedma y Las Grutas"
      zonaQuery="Viedma"
      regionLabel="Costa Atlántica · Provincia de Río Negro"
      breadcrumbLabel="Viedma & Las Grutas"
      intro="ALTUM SCI extiende su práctica colegiada hacia la capital provincial y el corredor costero rionegrino: propiedades residenciales en Viedma, oportunidades frente al mar en Las Grutas y valuaciones periciales con supervisión directa de Estela Mari Rojas (Mat. 35 RP 2026)."
      servicios={[
        {
          num: "01",
          titulo: "Residencias en Viedma & El Cóndor",
          descripcion:
            "Comercialización reservada de viviendas familiares, terrenos y propiedades sobre la ribera del Río Negro y el balneario El Cóndor.",
        },
        {
          num: "02",
          titulo: "Activos Turísticos en Las Grutas",
          descripcion:
            "Asesoramiento en departamentos, complejos de renta temporaria y lotes con proyección en la principal plaza balnearia de la Patagonia.",
        },
        {
          num: "03",
          titulo: "Auditoría Dominial & Escrituración",
          descripcion:
            "Verificación previa de títulos, planos e informes registrales ante el Registro de la Propiedad Inmueble de Río Negro.",
        },
        {
          num: "04",
          titulo: "Tasaciones Periciales",
          descripcion:
            "Valuaciones profesionales con criterio de mercado local para propietarios residentes e inversores a distancia.",
        },
      ]}
      barriosTitulo="Corredor costero y capital provincial"
      barrios={[
        "Viedma Centro",
        "Costanera Río Negro",
        "Balneario El Cóndor",
        "Las Grutas · Bajadas Centrales",
        "Piedras Coloradas",
        "San Antonio Oeste",
        "San Antonio Este",
      ]}
      ctaTitulo="Invertí en la Costa Atlántica de Río Negro"
      ctaTexto="Mantenemos los valores en reserva para resguardar cada negociación. Escribinos para recibir opciones curadas en Viedma o Las Grutas."
      waMensaje="Hola Estela (ALTUM SCI), quisiera consultar de manera privada por propiedades o tasaciones en Viedma / Las Grutas, Río Negro."
    />
  );
}
