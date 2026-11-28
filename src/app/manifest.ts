import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ALTUM SCI · Servicios & Consultoría Inmobiliaria",
    short_name: "ALTUM SCI",
    description:
      "Inmobiliaria boutique y consultoría patrimonial en la Provincia de Río Negro. Estela Mari Rojas (Mat. 35 RP 2026).",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F4EE",
    theme_color: "#F7F4EE",
    lang: "es-AR",
    icons: [
      {
        src: "/favicon-altum.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
