import { CircleDashed, Clapperboard, Images } from "lucide-react";
import type { FormatoContenido } from "@/lib/crm-types";

/** Identidad visual de las publicaciones: el ícono distingue el formato aun sin color ni texto. */
export const FORMATOS: Record<
  FormatoContenido,
  { label: string; Icon: typeof Images; cls: string }
> = {
  carrusel: {
    label: "Carrusel",
    Icon: Images,
    cls: "bg-[#8A3B2A]/[0.12] text-[#7A3022]",
  },
  historia: {
    label: "Historia",
    Icon: CircleDashed,
    cls: "bg-[#2F5D62]/[0.12] text-[#244B4F]",
  },
  reel: {
    label: "Reel",
    Icon: Clapperboard,
    cls: "bg-[#5B3A6E]/[0.12] text-[#4D2F5E]",
  },
};

/** Muestra los bloques "IDEA: … / TEXTO SUGERIDO: …" de las notas; el texto a publicar va destacado. */
export function NotasPublicacion({ notas }: { notas: string }) {
  return (
    <div className="mt-3 space-y-3">
      {notas.split(/\n{2,}/).map((bloque, i) => {
        const m = bloque.match(/^([A-ZÁÉÍÓÚ ]{4,}):\s*([\s\S]*)$/);
        if (!m) {
          return (
            <p key={i} className="whitespace-pre-line text-xs leading-relaxed text-[#4E4A43]">
              {bloque}
            </p>
          );
        }
        const [, etiqueta, texto] = m;
        const publicar = etiqueta === "TEXTO SUGERIDO";
        return (
          <div
            key={i}
            className={publicar ? "rounded-xl border border-[#9A783C]/40 bg-[#FCFBF8] p-3" : ""}
          >
            <p className="text-[11px] font-semibold text-[#7D6030]">
              {etiqueta.charAt(0) + etiqueta.slice(1).toLowerCase()}
            </p>
            <p
              className={`mt-0.5 whitespace-pre-line leading-relaxed ${
                publicar ? "select-all text-sm text-[#161513]" : "text-xs text-[#4E4A43]"
              }`}
            >
              {texto}
            </p>
          </div>
        );
      })}
    </div>
  );
}
