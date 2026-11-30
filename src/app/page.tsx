import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/marketing/Hero";
import SectionRail from "@/components/marketing/SectionRail";
import ArchitecturalIntroCurtain from "@/components/ui/ArchitecturalIntroCurtain";
import { FaqJsonLd } from "@/components/seo/FaqJsonLd";
import { listPublicadas } from "@/lib/db";
import type { PropiedadDestacada } from "@/components/marketing/PropiedadesDestacadasHome";
import { getSiteConfig } from "@/lib/site-config";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://altumsci.com.ar";

export const metadata: Metadata = {
  title:
    "ALTUM SCI · Inmobiliaria Boutique & Consultoría Patrimonial en Río Negro",
  description:
    "Propiedades exclusivas, residencias, desarrollos y tasaciones periciales en la Provincia de Río Negro (Cipolletti, San Carlos de Bariloche, General Roca y Catriel). Dirección directa de Estela Mari Rojas (Mat. 35 RP 2026).",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    title:
      "ALTUM SCI · Inmobiliaria Boutique & Consultoría Patrimonial en Río Negro",
    description:
      "Curaduría privada de propiedades en la Provincia de Río Negro con respaldo legal colegiado y máxima confidencialidad.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "ALTUM SCI · Servicios & Consultoría Inmobiliaria — Río Negro",
      },
    ],
  },
};

const CaminosValor = dynamic(
  () => import("@/components/marketing/CaminosValor"),
);
const GaleriaEnMovimiento = dynamic(
  () => import("@/components/marketing/GaleriaEnMovimiento"),
);
const PropuestaValor = dynamic(
  () => import("@/components/marketing/PropuestaValor"),
);
const PropiedadesDestacadasHome = dynamic(
  () => import("@/components/marketing/PropiedadesDestacadasHome"),
);
const ZonasInteractivas = dynamic(
  () => import("@/components/marketing/ZonasInteractivas"),
);
const Nosotros = dynamic(() => import("@/components/marketing/Nosotros"));
const HojaDeRutaInteractiva = dynamic(
  () => import("@/components/marketing/HojaDeRutaInteractiva"),
);
const TasadorExpress = dynamic(
  () => import("@/components/marketing/TasadorExpress"),
);
const CierreConsulta = dynamic(
  () => import("@/components/marketing/CierreConsulta"),
);
const FAQ = dynamic(() => import("@/components/marketing/FAQ"));

export const revalidate = 60;

export default async function HomePage() {
  let propiedadesDestacadas: PropiedadDestacada[] = [];
  const siteConfig = await getSiteConfig();

  try {
    propiedadesDestacadas = (await listPublicadas({
      limit: 6,
    })) as unknown as PropiedadDestacada[];
  } catch {
    /* Firestore not configured yet */
  }

  const renderSection = (id: string) => {
    switch (id) {
      case "caminos":
        return <CaminosValor key="caminos" />;
      case "galeria":
        return <GaleriaEnMovimiento key="galeria" />;
      case "propuesta":
        return (
          <PropuestaValor
            key="propuesta"
            statsCustom={siteConfig.statsManifiesto}
          />
        );
      case "propiedades":
        return (
          <div key="propiedades" id="sec-propiedades">
            <PropiedadesDestacadasHome propiedades={propiedadesDestacadas} />
          </div>
        );
      case "zonas":
        return (
          <div key="zonas" id="sec-zonas">
            <ZonasInteractivas zonasCustom={siteConfig.zonas} />
          </div>
        );
      case "nosotros":
        return (
          <div key="nosotros" id="sec-nosotros">
            <Nosotros perfil={siteConfig.perfil} />
          </div>
        );
      case "hoja_ruta":
        return <HojaDeRutaInteractiva key="hoja_ruta" />;
      case "tasador":
        return <TasadorExpress key="tasador" />;
      case "faq":
        return <FAQ key="faq" faqsCustom={siteConfig.faqs} />;
      case "cierre":
        return <CierreConsulta key="cierre" />;
      default:
        return null;
    }
  };

  return (
    <>
      {siteConfig.theme.mostrarCortina && <ArchitecturalIntroCurtain />}
      <SectionRail />

      {/* 01 · Apertura Arquitectónica (siempre visible arriba) */}
      <div id="sec-inicio">
        <Hero
          heroConfig={siteConfig.hero}
          propiedades={propiedadesDestacadas}
        />
      </div>

      {/* Capítulos dinámicos: visibilidad y orden editables desde /admin/configuracion */}
      {siteConfig.secciones
        .filter((s) => s.visible)
        .map((s) => renderSection(s.id))}

      <FaqJsonLd />
    </>
  );
}
