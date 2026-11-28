"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, MessageCircle, Trash2, X } from "lucide-react";
import { useFavorites } from "@/lib/favorites";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { showAltumToast } from "@/components/ui/AltumToast";

const META_KEY = "altum:favoritos-meta";

export function saveFavoriteTitle(id: string, titulo: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(META_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    map[id] = titulo;
    window.localStorage.setItem(META_KEY, JSON.stringify(map));
  } catch {
    /* ignore storage errors */
  }
}

function readFavoriteTitles(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(META_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function CarpetaPrivadaDrawer() {
  const { ids, toggle } = useFavorites();
  const [open, setOpen] = useState(false);
  const [titles, setTitles] = useState<Record<string, string>>({});

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = () => {
      setTitles(readFavoriteTitles());
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) close();
    };
    window.addEventListener("altum:open-carpeta", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("altum:open-carpeta", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;

  const listaTexto = ids
    .map((id, i) => `${i + 1}. ${titles[id] || `Propiedad #${id}`}`)
    .join("\n");

  const waDossier = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    ids.length > 0
      ? `Hola Estela (ALTUM SCI), armé mi carpeta privada con ${ids.length} ${ids.length === 1 ? "propiedad" : "propiedades"} y quisiera recibir el dossier consolidado y valores privados:\n\n${listaTexto}`
      : "Hola Estela (ALTUM SCI), quisiera armar una selección privada de propiedades en Río Negro acorde a mi perfil.",
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mi Carpeta Privada"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="no-print fixed inset-0 z-[92] flex justify-end bg-[#161513]/45 backdrop-blur-sm"
    >
      <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-[#161513]/10 bg-[#F7F4EE] text-[#161513] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#161513]/10 px-6 py-5 bg-[#FCFBF8]">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#EFEAE0] text-[#9A783C]">
              <Bookmark className="h-4 w-4" />
            </span>
            <div>
              <p className="font-body text-[9.5px] uppercase tracking-[0.26em] text-[#9A783C]">
                Selección Confidencial
              </p>
              <h2 className="font-display text-2xl text-[#161513]">
                Mi Carpeta Privada
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar Mi Carpeta Privada"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#161513]/15 text-[#4E4A43] hover:border-[#9A783C] hover:text-[#161513] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {ids.length === 0 ? (
            <div className="rounded-3xl border border-[#161513]/10 bg-[#FCFBF8] p-7 text-center space-y-4">
              <p className="font-display text-2xl text-[#161513]">
                Tu carpeta está vacía
              </p>
              <p className="font-body text-xs leading-relaxed text-[#4E4A43]">
                Guardá propiedades desde la cartera para compararlas y solicitar
                en un solo paso un dossier consolidado con valores privados.
              </p>
              <Link
                href="/proyectos"
                onClick={close}
                className="inline-flex items-center gap-2 rounded-full bg-[#161513] px-5 py-3 font-body text-[10.5px] uppercase tracking-[0.2em] text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
              >
                <span>Explorar cartera</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <>
              <p className="font-body text-xs text-[#5E584F]">
                {ids.length}{" "}
                {ids.length === 1
                  ? "propiedad seleccionada"
                  : "propiedades seleccionadas"}{" "}
                · Condición comercial:{" "}
                <strong className="text-[#161513]">Valor privado</strong>
              </p>
              <ul className="space-y-3">
                {ids.map((id) => (
                  <li
                    key={id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#161513]/10 bg-[#FCFBF8] p-4"
                  >
                    <Link
                      href={`/proyectos/${id}`}
                      onClick={close}
                      className="min-w-0 flex-1 group"
                    >
                      <p className="truncate font-display text-lg text-[#161513] group-hover:text-[#9A783C] transition-colors">
                        {titles[id] || `Propiedad #${id}`}
                      </p>
                      <p className="font-body text-[10px] uppercase tracking-[0.2em] text-[#9A783C]">
                        Ver ficha privada →
                      </p>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        toggle(id);
                        showAltumToast("Quitada de Mi Carpeta Privada");
                      }}
                      aria-label="Quitar de Mi Carpeta Privada"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#161513]/10 text-[#5E584F] hover:border-[#9A783C] hover:text-[#161513] transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#161513]/10 bg-[#FCFBF8] p-6 space-y-3">
          <a
            href={waDossier}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer-ink w-full inline-flex items-center justify-center gap-2.5 rounded-full py-3.5 px-6 font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FCFBF8]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>
              {ids.length > 0
                ? "Solicitar dossier consolidado"
                : "Pedir curaduría a medida"}
            </span>
          </a>
          {ids.length > 0 && (
            <Link
              href="/proyectos?fav=1"
              onClick={close}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#161513]/15 py-3 px-5 font-body text-[10.5px] uppercase tracking-[0.2em] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
            >
              <span>Ver guardadas en la cartera</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
