export const focusRing =
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-champagne";

export const tipoLabel: Record<string, string> = {
  venta: "Residencia",
  alquiler: "Locación",
  desarrollo: "Desarrollo",
  lote: "Lote Exclusivo",
  chacra: "Chacra & Campo",
};

export const estadoLabel: Record<string, string> = {
  disponible: "Disponible",
  en_construccion: "En Desarrollo",
  reservado: "Reservado",
  vendido: "Escriturado",
};

/** Los valores no se publican en el sitio público: política de confidencialidad de lujo. */
export function formatPrecio(
  ...args: [precio?: number | null, moneda?: string]
): string {
  void args;
  return "Valor privado";
}
