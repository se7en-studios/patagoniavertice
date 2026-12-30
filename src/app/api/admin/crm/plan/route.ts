import { NextResponse } from "next/server";
import { cargarPlanEnero } from "@/lib/crm-server-sync";

// Auth: middleware (matcher /api/admin/*). Sin cuerpo: la grilla sale del servidor.
export async function POST() {
  try {
    const data = await cargarPlanEnero();
    return NextResponse.json({
      success: true,
      data,
      serverTime: new Date().toISOString(),
    });
  } catch (err: unknown) {
    console.error("Error al cargar el plan de contenidos", err);
    return NextResponse.json(
      { success: false, error: "No se pudo cargar el plan de enero" },
      { status: 500 },
    );
  }
}
