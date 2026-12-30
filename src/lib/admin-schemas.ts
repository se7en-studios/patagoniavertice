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

// CRM: el guardado manda todo el store. Los registros viejos sólo necesitan un id usable como
// documento (validarlos a fondo trabaría cualquier guardado); las publicaciones se validan enteras.
const registroCRM = z.looseObject({
  id: z.string().min(1).max(200).regex(/^[^/]+$/),
});

const contenidoSchema = z.looseObject({
  titulo: z.string().trim().min(1).max(200),
  formato: z.enum(["carrusel", "historia", "reel"]),
  estado: z.enum(["programado", "confirmado", "realizado", "reprogramado", "cancelado"]),
  fecha: z.iso.date(),
  hora_inicio: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  notas: z.string().max(5000).optional(),
});

export const crmPayloadSchema = z.object({
  clientes: z.array(registroCRM),
  tareas: z.array(registroCRM),
  eventos: z.array(
    registroCRM.superRefine((ev, ctx) => {
      if (ev.tipo !== "contenido") return;
      const r = contenidoSchema.safeParse(ev);
      for (const i of r.error?.issues ?? []) {
        ctx.addIssue({ code: "custom", path: i.path, message: i.message });
      }
    }),
  ),
  leadsMeta: z.record(z.string(), z.looseObject({})).optional(),
  // Decide qué se borra: tiene que ser una fecha real, no cualquier texto.
  since: z.iso.datetime().optional(),
});
