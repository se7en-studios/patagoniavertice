const FALLBACK_COVER = "/casa.avif";

/** Primera fotografía disponible de la propiedad; si no tiene, imagen editorial de respaldo. */
export function coverImage(imagenes: string[] | null | undefined): string {
  const valid = (imagenes ?? []).filter(
    (src) => typeof src === "string" && src.trim().length > 0,
  );
  return valid[0] ?? FALLBACK_COVER;
}

/** Fotos para la galería de la ficha: sin repetir la portada. */
export function galleryImages(
  imagenes: string[] | null | undefined,
  cover: string,
): string[] {
  return (imagenes ?? []).filter(
    (src) => typeof src === "string" && src.trim().length > 0 && src !== cover,
  );
}
