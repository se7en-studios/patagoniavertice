const DEFAULT_LOGO_PNG = "/logo-altum-crop.png";
const DEFAULT_LOGO_WEBP = "/logo-altum-crop.webp";

/**
 * Logo para el sitio público: el PNG original (180×211, 49 KB) se muestra a
 * ~32px de alto, así que se sirve una versión WebP de 82×96 (6 KB). Un logo
 * personalizado cargado desde el CMS se respeta tal cual.
 */
export function publicLogoSrc(logoUrl?: string | null): string {
  if (!logoUrl || logoUrl === DEFAULT_LOGO_PNG) return DEFAULT_LOGO_WEBP;
  return logoUrl;
}
