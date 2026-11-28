import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSiteConfig, saveSiteConfig, SiteConfig } from "@/lib/site-config";

const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Color HEX inválido (ej: #9A783C)");

const themePatchSchema = z
  .object({
    preset: z
      .enum([
        "caliza-bronce",
        "marfil-salvia",
        "piedra-grafito",
        "arena-terracota",
        "custom",
      ])
      .optional(),
    bgPrimary: hexColor.optional(),
    bgSecondary: hexColor.optional(),
    surfaceCard: hexColor.optional(),
    inkPrimary: hexColor.optional(),
    inkSecondary: hexColor.optional(),
    accent: hexColor.optional(),
    borderRadius: z.enum(["editorial", "arquitectonico", "organico"]).optional(),
    fontStyle: z.enum(["clasica", "contemporanea"]).optional(),
    motionLevel: z.enum(["elegante", "sutil", "ninguna"]).optional(),
    mostrarCortina: z.boolean().optional(),
    mostrarGrano: z.boolean().optional(),
  })
  .optional();

export async function GET() {
  try {
    const config = await getSiteConfig();
    return NextResponse.json({ success: true, data: config });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error al obtener configuración";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SiteConfig;
    if (!body || !body.perfil) {
      return NextResponse.json(
        { success: false, error: "Datos de configuración incompletos" },
        { status: 400 },
      );
    }

    if (body.theme) {
      const parsedTheme = themePatchSchema.safeParse(body.theme);
      if (!parsedTheme.success) {
        return NextResponse.json(
          {
            success: false,
            error:
              parsedTheme.error.issues[0]?.message ??
              "Configuración de estética inválida",
          },
          { status: 400 },
        );
      }
    }

    const saved = await saveSiteConfig(body);
    if (!saved) {
      return NextResponse.json(
        { success: false, error: "No se pudo guardar la configuración en Firestore" },
        { status: 500 },
      );
    }

    // La landing se regenera ya, sin esperar el ISR de 60 s
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, data: body });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Error al guardar la configuración";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
