import { NextResponse } from "next/server";
import { crmPayloadSchema } from "@/lib/admin-schemas";
import { CRMStoreData } from "@/lib/crm-types";
import { readCRMStore, writeCRMStore } from "@/lib/crm-server-sync";

// Auth: middleware (matcher /api/admin/*)
// serverTime: el admin lo devuelve en el POST (`since`) para que el servidor sepa qué registros ya vio.
export async function GET() {
  try {
    const data = await readCRMStore();
    return NextResponse.json({
      success: true,
      data,
      serverTime: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error al cargar CRM";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json().catch(() => null);
    // Se guarda el cuerpo original (no lo parseado) para no perder campos de registros viejos.
    const { since, ...body } = (json ?? {}) as CRMStoreData & {
      since?: string;
    };
    if (!crmPayloadSchema.safeParse(json).success) {
      return NextResponse.json(
        { success: false, error: "Formato de datos CRM inválido" },
        { status: 400 },
      );
    }
    const data = await writeCRMStore(
      { ...body, leadsMeta: body.leadsMeta ?? {} },
      typeof since === "string" ? since : undefined,
    );
    return NextResponse.json({
      success: true,
      data,
      serverTime: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error al guardar CRM";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
