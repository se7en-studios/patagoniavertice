"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Compass,
  MapPin,
  MessageCircle,
  Scale,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { GUIAS_SEO } from "@/lib/guias-seo";

interface CommandItem {
  id: string;
  group: "Acciones rápidas" | "Plazas de Río Negro" | "Guías editoriales" | "Navegación";
  label: string;
  hint: string;
  keywords: string;
  icon: "map" | "book" | "compass" | "sparkles" | "bookmark" | "message" | "scale";
  run: () => void;
}

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    requestAnimationFrame(() => prevFocusRef.current?.focus());
  }, []);

  const openPalette = useCallback(() => {
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    setActiveIdx(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close();
        else openPalette();
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        close();
      }
    };
    const onOpenEvt = () => openPalette();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("altum:open-command", onOpenEvt);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("altum:open-command", onOpenEvt);
    };
  }, [open, close, openPalette]);

  const items: CommandItem[] = useMemo(() => {
    const go = (href: string) => () => {
      close();
      router.push(href);
    };
    return [
      {
        id: "act-concierge",
        group: "Acciones rápidas",
        label: "Abrir Concierge Privado (Estela Mari Rojas)",
        hint: "Agenda o consulta confidencial",
        keywords: "concierge whatsapp estela consulta privada agenda reunion",
        icon: "message",
        run: () => {
          close();
          window.dispatchEvent(
            new CustomEvent("altum:open-concierge", {
              detail: { mode: "adquirir" },
            }),
          );
        },
      },
      {
        id: "act-carpeta",
        group: "Acciones rápidas",
        label: "Abrir Mi Carpeta Privada",
        hint: "Propiedades guardadas y dossier consolidado",
        keywords: "favoritos carpeta guardados dossier comparar",
        icon: "bookmark",
        run: () => {
          close();
          window.dispatchEvent(new CustomEvent("altum:open-carpeta"));
        },
      },
      {
        id: "act-tasaciones-oficiales",
        group: "Acciones rápidas",
        label: "Tasaciones Oficiales 48 hs",
        hint: "/tasaciones · Dictamen pericial firmado (Mat. 35 RP 2026)",
        keywords: "tasaciones oficiales 48 hs tasar dictamen pericial sucesion valor",
        icon: "scale",
        run: go("/tasaciones"),
      },
      {
        id: "act-tasador",
        group: "Acciones rápidas",
        label: "Solicitar Tasación Pericial Express",
        hint: "Mat. 35 RP 2026 · Río Negro",
        keywords: "tasacion tasar vender propiedad valor pericial",
        icon: "scale",
        run: go("/#sec-tasador"),
      },
      {
        id: "act-hoja-ruta",
        group: "Acciones rápidas",
        label: "Simulador de Hoja de Ruta Operativa",
        hint: "Etapas legales para comprar, vender o invertir a distancia",
        keywords: "hoja ruta etapas protocolo compra venta distancia sucesion",
        icon: "sparkles",
        run: go("/#sec-hoja-ruta"),
      },
      {
        id: "plaza-cipolletti",
        group: "Plazas de Río Negro",
        label: "Cipolletti — Alto Valle",
        hint: "Residencias, barrios cerrados y desarrollos",
        keywords: "cipolletti alto valle manzanar tilos",
        icon: "map",
        run: go("/inmobiliaria-cipolletti"),
      },
      {
        id: "plaza-bariloche",
        group: "Plazas de Río Negro",
        label: "San Carlos de Bariloche — Cordillera",
        hint: "Residencias de montaña y costa de lago",
        keywords: "bariloche cordillera nahuel huapi bustillo llao arelauquen",
        icon: "map",
        run: go("/inmobiliaria-bariloche"),
      },
      {
        id: "plaza-roca",
        group: "Plazas de Río Negro",
        label: "General Roca — Alto Valle",
        hint: "Chacras productivas y barrios consolidados",
        keywords: "general roca chacras alto valle stefenelli",
        icon: "map",
        run: go("/inmobiliaria-general-roca"),
      },
      {
        id: "plaza-catriel",
        group: "Plazas de Río Negro",
        label: "Catriel — Norte Rionegrino",
        hint: "Activos corporativos, lotes y locaciones",
        keywords: "catriel norte rionegrino petrolero alquileres",
        icon: "map",
        run: go("/inmobiliaria-catriel"),
      },
      {
        id: "plaza-viedma",
        group: "Plazas de Río Negro",
        label: "Viedma & Las Grutas — Costa Atlántica",
        hint: "Residencias costeras y activos turísticos",
        keywords: "viedma las grutas costa atlantica condor mar",
        icon: "map",
        run: go("/inmobiliaria-viedma-las-grutas"),
      },
      ...GUIAS_SEO.map((g) => ({
        id: `guia-${g.slug}`,
        group: "Guías editoriales" as const,
        label: g.titulo,
        hint: `${g.tipo} · ${g.tiempoLectura}`,
        keywords: `${g.titulo} ${g.tipo} ${g.subtitulo}`.toLowerCase(),
        icon: "book" as const,
        run: go(`/guias/${g.slug}`),
      })),
      {
        id: "nav-cartera",
        group: "Navegación",
        label: "Cartera de Propiedades",
        hint: "/proyectos",
        keywords: "cartera propiedades catalogo listado buscar",
        icon: "compass",
        run: go("/proyectos"),
      },
      {
        id: "nav-servicios",
        group: "Navegación",
        label: "Servicios & Consultoría Patrimonial",
        hint: "/servicios",
        keywords: "servicios consultoria administracion contratos",
        icon: "compass",
        run: go("/servicios"),
      },
      {
        id: "nav-nosotros",
        group: "Navegación",
        label: "Dirección Titular — Estela Mari Rojas",
        hint: "/nosotros",
        keywords: "nosotros estela matricula colegio trayectoria",
        icon: "compass",
        run: go("/nosotros"),
      },
      {
        id: "nav-contacto",
        group: "Navegación",
        label: "Contacto Privado & Agenda",
        hint: "/contacto",
        keywords: "contacto email telefono oficina agenda",
        icon: "compass",
        run: go("/contacto"),
      },
      {
        id: "nav-en",
        group: "Navegación",
        label: "International Investors (English)",
        hint: "/en",
        keywords: "english international investors patagonia real estate foreign",
        icon: "compass",
        run: go("/en"),
      },
    ];
  }, [close, router]);

  const filtered = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (!q) return items;
    return items.filter((item) => {
      const hay = `${item.label} ${item.hint} ${item.keywords}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return hay.includes(q);
    });
  }, [items, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const renderIcon = (kind: CommandItem["icon"]) => {
    const cls = "h-4 w-4 text-[#9A783C] shrink-0";
    switch (kind) {
      case "map":
        return <MapPin className={cls} />;
      case "book":
        return <BookOpen className={cls} />;
      case "bookmark":
        return <Bookmark className={cls} />;
      case "message":
        return <MessageCircle className={cls} />;
      case "scale":
        return <Scale className={cls} />;
      case "sparkles":
        return <Sparkles className={cls} />;
      default:
        return <Compass className={cls} />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscador rápido ALTUM SCI"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="no-print fixed inset-0 z-[95] flex items-start justify-center bg-[#161513]/50 px-4 pt-[12vh] backdrop-blur-md"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#161513]/15 bg-[#FCFBF8] shadow-[0_32px_90px_-24px_rgba(22,21,19,0.4)]">
        {/* Input */}
        <div className="flex items-center gap-3 border-b border-[#161513]/10 px-5 py-4">
          <Search className="h-4 w-4 text-[#9A783C] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIdx((i) =>
                  filtered.length ? (i + 1) % filtered.length : 0,
                );
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIdx((i) =>
                  filtered.length
                    ? (i - 1 + filtered.length) % filtered.length
                    : 0,
                );
              } else if (e.key === "Enter" && filtered[activeIdx]) {
                e.preventDefault();
                filtered[activeIdx].run();
              }
            }}
            placeholder="Buscar plaza de Río Negro, guía, tasación o servicio..."
            aria-label="Buscar en ALTUM SCI"
            className="w-full bg-transparent font-body text-sm text-[#161513] placeholder:text-[#5E584F]/75 focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar buscador"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#161513]/10 text-[#5E584F] hover:border-[#9A783C] hover:text-[#161513] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[56vh] overflow-y-auto p-3">
          {filtered.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-xl text-[#161513]">
                Sin coincidencias para &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 font-body text-xs text-[#5E584F]">
                Probá con Cipolletti, Bariloche, tasación, guías o contacto.
              </p>
            </div>
          ) : (
            <ul role="listbox" className="space-y-1">
              {filtered.map((item, idx) => {
                const active = idx === activeIdx;
                const showGroup =
                  idx === 0 || filtered[idx - 1].group !== item.group;
                return (
                  <li key={item.id}>
                    {showGroup && (
                      <p className="px-3 pt-3 pb-1.5 font-body text-[9.5px] font-medium uppercase tracking-[0.26em] text-[#9A783C]">
                        {item.group}
                      </p>
                    )}
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={item.run}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors ${
                        active
                          ? "bg-[#EFEAE0] text-[#161513]"
                          : "text-[#4E4A43] hover:bg-[#F7F4EE]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {renderIcon(item.icon)}
                        <div className="min-w-0">
                          <p className="truncate font-body text-sm font-medium text-[#161513]">
                            {item.label}
                          </p>
                          <p className="truncate font-body text-[11px] text-[#5E584F]">
                            {item.hint}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#9A783C]" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-[#161513]/10 bg-[#F7F4EE] px-5 py-2.5 font-body text-[10px] tracking-[0.16em] uppercase text-[#5E584F]">
          <span>↑↓ navegar · Enter abrir · Esc cerrar</span>
          <span className="text-[#9A783C]">ALTUM Private Office</span>
        </div>
      </div>
    </div>
  );
}
