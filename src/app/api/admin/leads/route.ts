import { NextResponse } from "next/server";
import { deleteLead, listLeads, updateLeadEstado } from "@/lib/db";
import { leadPatchSchema } from "@/lib/admin-schemas";

// Auth: middleware (matcher /api/admin/*)
export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await listLeads() });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error al obtener leads";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const raw = await request.json();
    const parsed = leadPatchSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "ID y estado válidos requeridos",
        },
        { status: 400 },
      );
    }

    const data = await updateLeadEstado(parsed.data.id, parsed.data.estado);
    if (!data) {
      return NextResponse.json(
        { success: false, error: "Lead no encontrado" },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error al actualizar lead";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID de lead requerido" },
        { status: 400 },
      );
    }

    const deleted = await deleteLead(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Lead no encontrado" },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error al eliminar lead";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
