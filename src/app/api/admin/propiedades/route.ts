import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  actualizarPropiedad,
  crearPropiedad,
  eliminarPropiedad,
  listTodas,
} from "@/lib/db";
import {
  propiedadBaseSchema,
  propiedadUpdateSchema,
} from "@/lib/admin-schemas";

// Auth: middleware (matcher /api/admin/*)
const fail = (err: unknown, fallback: string) =>
  NextResponse.json(
    { success: false, error: err instanceof Error ? err.message : fallback },
    { status: 500 },
  );

// Toda escritura del admin regenera la landing al instante (home, catálogo, fichas, sitemap)
const refreshLanding = () => revalidatePath("/", "layout");

// GET: List all properties (both active and inactive)
export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await listTodas() });
  } catch (err) {
    return fail(err, "Error inesperado");
  }
}

// POST: Create a new property
export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = propiedadBaseSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Datos de propiedad inválidos",
        },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const now = new Date().toISOString();

    const data = await crearPropiedad({
      titulo: d.titulo,
      descripcion: d.descripcion,
      tipo: d.tipo,
      estado: d.estado,
      precio: d.precio,
      moneda: d.moneda,
      superficie_m2: d.superficie_m2,
      ambientes: d.ambientes,
      dormitorios: d.dormitorios,
      banos: d.banos,
      caracteristicas: d.caracteristicas,
      video_url: d.video_url,
      maps_url: d.maps_url,
      etiqueta_exclusiva: d.etiqueta_exclusiva,
      ubicacion: d.ubicacion || d.ciudad,
      barrio: d.barrio,
      ciudad: d.ciudad,
      imagenes:
        d.imagenes.length > 0 ? d.imagenes : ["/luxury/cipolletti-villa.jpg"],
      destacado: d.destacado,
      publicado: d.publicado,
      created_at: now,
      updated_at: now,
    });

    refreshLanding();
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return fail(err, "Error al crear la propiedad");
  }
}

// PUT: Update an existing property
export async function PUT(request: Request) {
  try {
    const raw = await request.json();
    const parsed = propiedadUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Datos de propiedad inválidos",
        },
        { status: 400 },
      );
    }

    const { id, ...rest } = parsed.data;
    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    for (const [k, v] of Object.entries(rest)) {
      if (v !== undefined) patch[k] = v;
    }
    const data = await actualizarPropiedad(id, patch);

    if (!data) {
      return NextResponse.json(
        { success: false, error: "Propiedad no encontrada" },
        { status: 404 },
      );
    }
    refreshLanding();
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return fail(err, "Error al actualizar la propiedad");
  }
}

// DELETE: Remove a property
export async function DELETE(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID de propiedad requerido" },
        { status: 400 },
      );
    }

    await eliminarPropiedad(id);
    refreshLanding();
    return NextResponse.json({
      success: true,
      message: "Propiedad eliminada correctamente",
    });
  } catch (err) {
    return fail(err, "Error al eliminar la propiedad");
  }
}
