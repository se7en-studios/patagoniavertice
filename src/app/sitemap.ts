import { MetadataRoute } from "next";
import { listPublicadas } from "@/lib/db";
import { siteUrl } from "@/lib/seo";
import { GUIAS_SEO } from "@/lib/guias-seo";

type Entry = [
  path: string,
  changeFrequency: "daily" | "weekly" | "monthly",
  priority: number,
];

const STATIC: Entry[] = [
  ["", "weekly", 1],
  ["/en", "weekly", 0.9],
  ["/proyectos", "weekly", 0.95],
  ["/tasaciones", "weekly", 0.9],
  ["/guias", "weekly", 0.85],
  ["/propiedades-rio-negro", "monthly", 0.85],
  ["/inmobiliaria-cipolletti", "monthly", 0.85],
  ["/inmobiliaria-bariloche", "monthly", 0.85],
  ["/inmobiliaria-general-roca", "monthly", 0.85],
  ["/inmobiliaria-catriel", "monthly", 0.85],
  ["/inmobiliaria-viedma-las-grutas", "monthly", 0.85],
  ["/servicios", "monthly", 0.8],
  ["/contacto", "monthly", 0.75],
  ["/nosotros", "monthly", 0.7],
  ["/sumate", "monthly", 0.4],
];

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = STATIC.map(
    ([path, changeFrequency, priority]) => ({
      url: `${siteUrl}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    }),
  );

  const guiaPages: MetadataRoute.Sitemap = GUIAS_SEO.map((g) => ({
    url: `${siteUrl}/guias/${g.slug}`,
    lastModified: new Date(g.fechaActualizacion),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  let propertyPages: MetadataRoute.Sitemap = [];
  try {
    const data = await listPublicadas();
    propertyPages = data.map((p) => ({
      url: `${siteUrl}/proyectos/${p.id}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));
  } catch {
    /* Firestore no disponible */
  }

  return [...staticPages, ...guiaPages, ...propertyPages];
}
