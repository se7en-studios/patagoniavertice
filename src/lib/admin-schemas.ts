import { z } from "zod";

const optNum = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
  z.number().finite().nonnegative().nullable(),
);

const optInt = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
  z.number().int().nonnegative().max(50).nullable(),
);

const tipoEnum = z.enum(["venta", "alquiler", "desarrollo", "lote", "chacra"]);
const estadoEnum = z.enum([
  "disponible",
  "reservado",
  "vendido",
  "en_construccion",
]);
const monedaEnum = z.enum(["USD", "ARS"]);

export const propiedadBaseSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(2, "Ingresá un título de al menos 2 caracteres")
    .max(160),
  descripcion: z.string().trim().max(8000).optional().default(""),
  tipo: tipoEnum.optional().default("venta"),
  estado: estadoEnum.optional().default("disponible"),
  precio: optNum.optional().default(null),
  moneda: monedaEnum.optional().default("USD"),
  superficie_m2: optNum.optional().default(null),
  ambientes: z.string().trim().max(60).nullable().optional().default(null),
  dormitorios: optInt.optional().default(null),
  banos: optInt.optional().default(null),
  caracteristicas: z
    .array(z.string().trim().min(1).max(80))
    .max(30)
    .optional()
    .default([]),
  video_url: z.string().trim().max(500).nullable().optional().default(null),
  maps_url: z.string().trim().max(500).nullable().optional().default(null),
  etiqueta_exclusiva: z.string().trim().max(60).nullable().optional().default(null),
  ubicacion: z
    .string()
    .trim()
    .max(200)
    .nullable()
    .optional()
    .default("Provincia de Río Negro"),
  barrio: z.string().trim().max(120).nullable().optional().default(null),
  ciudad: z
    .string()
    .trim()
    .min(2, "Indicá la localidad")
    .max(120)
    .optional()
    .default("Cipolletti"),
  imagenes: z
    .array(z.string().trim().min(1).max(600000))
    .max(20)
    .optional()
    .default(["/luxury/cipolletti-villa.jpg"]),
  destacado: z.boolean().optional().default(false),
  publicado: z.boolean().optional().default(true),
});

/** Esquema PUT sin defaults: solo actualiza los campos explícitamente enviados. */
export const propiedadUpdateSchema = z.object({
  id: z.string().trim().min(1, "ID de propiedad requerido"),
  titulo: z.string().trim().min(2).max(160).optional(),
  descripcion: z.string().trim().max(8000).nullable().optional(),
  tipo: tipoEnum.optional(),
  estado: estadoEnum.optional(),
  precio: optNum.optional(),
  moneda: monedaEnum.optional(),
  superficie_m2: optNum.optional(),
  ambientes: z.string().trim().max(60).nullable().optional(),
  dormitorios: optInt.optional(),
  banos: optInt.optional(),
  caracteristicas: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
  video_url: z.string().trim().max(500).nullable().optional(),
  maps_url: z.string().trim().max(500).nullable().optional(),
  etiqueta_exclusiva: z.string().trim().max(60).nullable().optional(),
  ubicacion: z.string().trim().max(200).nullable().optional(),
  barrio: z.string().trim().max(120).nullable().optional(),
  ciudad: z.string().trim().min(2).max(120).optional(),
  imagenes: z.array(z.string().trim().min(1).max(600000)).max(20).optional(),
  destacado: z.boolean().optional(),
  publicado: z.boolean().optional(),
});

export const leadPatchSchema = z.object({
  id: z.string().trim().min(1, "ID de lead requerido"),
  estado: z.enum(["nuevo", "contactado", "en_seguimiento", "cerrado"]),
});
