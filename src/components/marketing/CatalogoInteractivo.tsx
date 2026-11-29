"use client";

import { coverImage } from "@/lib/property-images";
import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { m, AnimatePresence } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Check, MapPin, Maximize2, Scale, Search, ShieldCheck } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { useFavorites } from "@/lib/favorites";
import FavoriteButton from "@/components/catalogo/FavoriteButton";
import ShareButton from "@/components/catalogo/ShareButton";
import WhatsAppLink from "@/components/catalogo/WhatsAppLink";
import ComparadorPropiedades, {
  MAX_COMPARE,
} from "@/components/marketing/ComparadorPropiedades";
import { estadoLabel, focusRing, tipoLabel } from "@/components/catalogo/ui";
import { LUX_EASE } from "@/lib/animation-config";

export interface ItemPropiedad {
  id: string;
  titulo: string;
  barrio?: string;
  ciudad: string;
  tipo: string;
  estado: string;
  imagenes: string[];
  descripcion: string;
  precio?: number | null;
  moneda?: string;
  superficie_m2?: number | null;
  dormitorios?: number | null;
  banos?: number | null;
  ambientes?: string | null;
  etiqueta_exclusiva?: string | null;
  caracteristicas?: string[] | null;
  created_at?: string;
}

const estadoBadge: Record<string, string> = {
  disponible:
    "bg-[#161513]/80 text-champagne border border-champagne/40 backdrop-blur-md",
  en_construccion:
    "bg-[#161513]/80 text-[#FCFBF8]/90 border border-white/25 backdrop-blur-md",
  reservado:
    "bg-[#161513]/85 text-[#FCFBF8]/75 border border-white/20 backdrop-blur-md",
  vendido:
    "bg-[#12261C]/90 text-emerald-200 border border-emerald-400/35 backdrop-blur-md",
};

const CIUDADES_RIO_NEGRO = [
  "Cipolletti",
  "San Carlos de Bariloche",
  "General Roca",
  "Catriel",
  "Viedma",
  "Las Grutas",
] as const;

const TIPOS_FILTRO = ["venta", "lote", "desarrollo", "chacra", "alquiler"] as const;

const ORDENES = [
  { id: "", label: "Destacadas primero" },
  { id: "recientes", label: "Más recientes" },
  { id: "sup_desc", label: "Mayor superficie" },
] as const;

const fieldClass = `w-full bg-[#F7F4EE] border border-[#161513]/15 rounded-xl px-4 py-2.5 text-xs font-body text-[#161513] placeholder:text-[#5E584F]/70 focus:outline-none focus:border-bronce ${focusRing} transition-colors [&>option]:bg-[#FCFBF8] [&>option]:text-[#161513]`;
const labelClass =
  "block font-body text-[9.5px] tracking-[0.22em] uppercase text-bronce mb-2";

interface Filtros {
  q: string;
  tipo: string;
  ciudad: string;
  smin: number | null;
  smax: number | null;
  orden: string;
  fav: boolean;
}

function num(v: string | null): number | null {
  if (v === null || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function resolverCiudad(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "";
  if ((CIUDADES_RIO_NEGRO as readonly string[]).includes(clean)) return clean;
  const norm = clean
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return (
    CIUDADES_RIO_NEGRO.find((c) => {
      const cn = c
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return cn.includes(norm) || norm.includes(cn);
    }) ?? ""
  );
}

function leerFiltros(sp: URLSearchParams): Filtros {
  const tipo = sp.get("tipo") ?? "";
  const ciudad = resolverCiudad(sp.get("ciudad") ?? sp.get("zona") ?? "");
  const orden = sp.get("orden") ?? "";
  return {
    q: sp.get("q") ?? "",
    tipo: (TIPOS_FILTRO as readonly string[]).includes(tipo) ? tipo : "",
    ciudad,
    smin: num(sp.get("smin")),
    smax: num(sp.get("smax")),
    orden: ORDENES.some((o) => o.id === orden) ? orden : "",
    fav: sp.get("fav") === "1",
  };
}

function aplicarFiltros(
  items: ItemPropiedad[],
  f: Filtros,
  favIds: string[],
): ItemPropiedad[] {
  const query = f.q.trim().toLowerCase();
  const haySup = f.smin !== null || f.smax !== null;

  const out = items.filter((p) => {
    if (f.fav && !favIds.includes(p.id)) return false;
    if (f.tipo && p.tipo !== f.tipo) return false;
    if (
      f.ciudad &&
      !p.ciudad.toLowerCase().includes(f.ciudad.toLowerCase())
    ) {
      return false;
    }
    if (haySup) {
      const s = p.superficie_m2;
      if (!s) return false;
      if (f.smin !== null && s < f.smin) return false;
      if (f.smax !== null && s > f.smax) return false;
    }
    if (query) {
      const hay = [p.titulo, p.barrio, p.ciudad, p.descripcion]
        .filter(Boolean)
        .some((t) => (t as string).toLowerCase().includes(query));
      if (!hay) return false;
    }
    return true;
  });

  if (f.orden === "recientes") {
    return [...out].sort((a, b) =>
      (b.created_at ?? "").localeCompare(a.created_at ?? ""),
    );
  }
  if (f.orden === "sup_desc") {
    return [...out].sort(
      (a, b) => (b.superficie_m2 ?? 0) - (a.superficie_m2 ?? 0),
    );
  }
  return out;
}

function descripcionChips(f: Filtros): { clave: string[]; label: string }[] {
  const chips: { clave: string[]; label: string }[] = [];
  if (f.q.trim())
    chips.push({ clave: ["q"], label: `Búsqueda: "${f.q.trim()}"` });
  if (f.tipo)
    chips.push({
      clave: ["tipo"],
      label: `Tipología: ${tipoLabel[f.tipo] ?? f.tipo}`,
    });
  if (f.ciudad)
    chips.push({ clave: ["ciudad"], label: `Localidad: ${f.ciudad}` });
  if (f.smin !== null)
    chips.push({
      clave: ["smin"],
      label: `Desde ${f.smin.toLocaleString("es-AR")} m²`,
    });
  if (f.smax !== null)
    chips.push({
      clave: ["smax"],
      label: `Hasta ${f.smax.toLocaleString("es-AR")} m²`,
    });
  if (f.fav) chips.push({ clave: ["fav"], label: "Solo mis favoritos" });
  return chips;
}

function DebouncedInput({
  id,
  value,
  onCommit,
  ...rest
}: {
  id: string;
  value: string;
  onCommit: (v: string) => void;
} & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "id"
>) {
  const [local, setLocal] = useState(value);

  useEffect(() => setLocal(value), [value]);

  useEffect(() => {
    if (local === value) return;
    const t = window.setTimeout(() => onCommit(local), 400);
    return () => window.clearTimeout(t);
  }, [local, value, onCommit]);

  return (
    <input
      id={id}
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      className={fieldClass}
      {...rest}
    />
  );
}

export default function CatalogoInteractivo({
  propiedadesIniciales,
}: {
  propiedadesIniciales: ItemPropiedad[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { ids: favIds } = useFavorites();
  const [comparar, setComparar] = useState<string[]>([]);

  const filtros = useMemo(
    () => leerFiltros(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const setParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const limpiarFiltros = () => {
    router.replace(pathname, { scroll: false });
  };

  const propiedadesFiltradas = useMemo(
    () => aplicarFiltros(propiedadesIniciales, filtros, favIds),
    [propiedadesIniciales, filtros, favIds],
  );

  const chips = useMemo(() => descripcionChips(filtros), [filtros]);
  const seleccionadas = useMemo(
    () => propiedadesIniciales.filter((p) => comparar.includes(p.id)),
    [propiedadesIniciales, comparar],
  );

  const toggleComparar = (id: string) => {
    setComparar((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  };

  const sinFavoritos = filtros.fav && favIds.length === 0;
  const waPrivado = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hola Estela (ALTUM SCI), quisiera consultar por propiedades disponibles en cartera privada en la Provincia de Río Negro.",
  )}`;

  // Si todavía no hay propiedades publicadas desde el Admin
  if (propiedadesIniciales.length === 0) {
    return (
      <div className="lux-surface rounded-3xl p-10 sm:p-16 text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-3">
          <span className="h-px w-8 bg-bronce/70" />
          <span className="lux-eyebrow text-[10px] text-bronce">
            Cartera Privada · Provincia de Río Negro
          </span>
          <span className="h-px w-8 bg-bronce/70" />
        </div>
        <h2 className="lux-display text-3xl sm:text-4xl text-[#161513]">
          Propiedades en{" "}
          <em className="rd-serif text-bronce">curaduría confidencial.</em>
        </h2>
        <p className="font-body text-sm sm:text-base text-[#4E4A43] max-w-xl mx-auto leading-relaxed font-light">
          Nuestro portfolio se gestiona exclusivamente desde dirección. Muchas
          residencias, chacras y lotes en Río Negro se presentan únicamente de
          manera reservada.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <WhatsAppLink
            origen="catalogo"
            href={waPrivado}
            className="lux-btn !h-12 !pl-6 !pr-2"
          >
            <span className="rd-roll">
              <span>Solicitar Cartera Privada</span>
              <span aria-hidden="true">Solicitar Cartera Privada</span>
            </span>
            <span className="rd-btn__icon !w-8 !h-8 !bg-[#FCFBF8] text-[#161513]">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </WhatsAppLink>
          <Link
            href="/contacto"
            className="inline-flex items-center justify-center rounded-full border border-[#161513]/20 hover:border-bronce px-6 h-12 font-body text-[10.5px] uppercase tracking-[0.2em] text-[#161513] hover:text-bronce transition-colors"
          >
            Enviar Requerimiento
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* ── Barra de Filtros Editorial Claro (sin rangos de precio) ── */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="lux-surface rounded-3xl p-6 lg:p-8 space-y-6"
        aria-label="Filtrar cartera de propiedades"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-4">
            <label htmlFor="filtro-q" className={labelClass}>
              Buscar propiedad o barrio
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-bronce absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <DebouncedInput
                id="filtro-q"
                type="search"
                value={filtros.q}
                onCommit={(v) => setParams({ q: v.trim() || null })}
                placeholder="Ej: barrio cerrado, chacra, Cipolletti..."
                style={{ paddingLeft: "2.25rem" }}
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filtro-tipo" className={labelClass}>
              Tipología
            </label>
            <select
              id="filtro-tipo"
              value={filtros.tipo}
              onChange={(e) => setParams({ tipo: e.target.value || null })}
              className={fieldClass}
            >
              <option value="">Todas</option>
              {TIPOS_FILTRO.map((t) => (
                <option key={t} value={t}>
                  {tipoLabel[t] ?? t}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filtro-ciudad" className={labelClass}>
              Río Negro
            </label>
            <select
              id="filtro-ciudad"
              value={filtros.ciudad}
              onChange={(e) => setParams({ ciudad: e.target.value || null })}
              className={fieldClass}
            >
              <option value="">Toda la provincia</option>
              {CIUDADES_RIO_NEGRO.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filtro-smin" className={labelClass}>
              Superficie mín. (m²)
            </label>
            <DebouncedInput
              id="filtro-smin"
              type="number"
              min={0}
              inputMode="numeric"
              value={filtros.smin !== null ? String(filtros.smin) : ""}
              onCommit={(v) => setParams({ smin: v.trim() || null })}
              placeholder="Ej: 200"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filtro-orden" className={labelClass}>
              Ordenar por
            </label>
            <select
              id="filtro-orden"
              value={filtros.orden}
              onChange={(e) => setParams({ orden: e.target.value || null })}
              className={fieldClass}
            >
              {ORDENES.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {chips.length > 0 && (
          <ul aria-label="Filtros activos" className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <li
                key={c.clave.join()}
                className="inline-flex items-center gap-1.5 pl-3.5 pr-1.5 py-1 rounded-full bg-bronce/10 text-bronce border border-bronce/30 font-body text-xs"
              >
                <span>{c.label}</span>
                <button
                  type="button"
                  onClick={() =>
                    setParams(Object.fromEntries(c.clave.map((k) => [k, null])))
                  }
                  aria-label={`Quitar filtro: ${c.label}`}
                  className={`px-1.5 py-0.5 hover:text-[#161513] ${focusRing}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[#161513]/10 font-body text-xs text-[#5E584F]">
          <span role="status" aria-live="polite" className="inline-flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-bronce" />
            Mostrando <strong className="text-[#161513]">{propiedadesFiltradas.length}</strong> de{" "}
            {propiedadesIniciales.length} propiedades en Río Negro
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              aria-pressed={filtros.fav}
              onClick={() => setParams({ fav: filtros.fav ? null : "1" })}
              className={`px-4 py-2 rounded-full border font-body text-[10px] tracking-[0.18em] uppercase transition-colors ${focusRing} ${
                filtros.fav
                  ? "bg-[#161513] text-[#FCFBF8] border-[#161513]"
                  : "border-[#161513]/15 text-[#4E4A43] hover:border-bronce hover:text-bronce"
              }`}
            >
              {filtros.fav ? "✓ " : ""}Favoritos ({favIds.length})
            </button>
            <ShareButton
              titulo="Cartera ALTUM SCI — Río Negro"
              label="Compartir búsqueda"
              className="px-4 py-2 rounded-full border border-[#161513]/15 text-[#4E4A43] font-body text-[10px] tracking-[0.18em] uppercase hover:border-bronce hover:text-bronce transition-colors"
            />
            {chips.length > 0 && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className={`px-3 py-2 text-bronce hover:underline text-[10.5px] tracking-[0.18em] uppercase ${focusRing}`}
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      </form>

      {/* ── Grid de Propiedades ───────────────────────────────────────────── */}
      {propiedadesFiltradas.length > 0 ? (
        <m.ul
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence>
            {propiedadesFiltradas.map((p, idx) => {
              const imagen = coverImage(p.imagenes);
              const badge = estadoBadge[p.estado] ?? estadoBadge.disponible;
              const enComparador = comparar.includes(p.id);
              const comparadorLleno =
                !enComparador && comparar.length >= MAX_COMPARE;

              return (
                <m.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{
                    duration: 0.65,
                    delay: (idx % 3) * 0.07,
                    ease: LUX_EASE,
                  }}
                  className="list-none"
                >
                  <article className="group h-full rounded-3xl lux-surface lux-surface-hover overflow-hidden flex flex-col justify-between">
                    <div>
                      <div
                        data-cursor="VER DOSSIER"
                        className="relative aspect-[16/11] overflow-hidden bg-[#E6DFD3]"
                      >
                        <Image
                          src={imagen}
                          alt={p.titulo}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover group-hover:scale-[1.06] transition-transform duration-1000 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#161513]/75 via-[#161513]/20 to-black/20" />

                        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
                          <span className="px-3.5 py-1.5 rounded-full bg-[#161513]/75 text-champagne border border-champagne/35 font-body text-[9.5px] uppercase tracking-[0.2em] backdrop-blur-md">
                            {p.tipo
                              ? (tipoLabel[p.tipo] ?? p.tipo)
                              : "Propiedad"}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full font-body text-[9.5px] uppercase tracking-[0.16em] ${badge}`}
                          >
                            {estadoLabel[p.estado] ?? estadoLabel.disponible}
                          </span>
                        </div>

                        <div className="absolute bottom-4 left-5 right-16 z-10 flex items-baseline justify-between gap-2">
                          <span className="font-display italic text-champagne text-lg leading-none">
                            Valor privado
                          </span>
                        </div>

                        <FavoriteButton
                          id={p.id}
                          titulo={p.titulo}
                          className="absolute bottom-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-[#161513]/80 text-champagne border border-champagne/35 hover:bg-champagne hover:text-[#161513] transition-colors"
                        />
                      </div>

                      <div className="p-6 sm:p-7 space-y-3">
                        <div className="flex items-center justify-between gap-2 text-[10.5px] font-body text-bronce uppercase tracking-[0.18em]">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {p.ciudad}
                            {p.barrio ? ` · ${p.barrio}` : ""}
                          </span>
                          {p.superficie_m2 ? (
                            <span className="inline-flex items-center gap-1 text-[#5E584F] shrink-0">
                              <Maximize2 className="w-3 h-3" />
                              {p.superficie_m2.toLocaleString("es-AR")} m²
                            </span>
                          ) : null}
                        </div>

                        <h2 className="font-display text-[#161513] text-2xl leading-snug group-hover:text-bronce transition-colors duration-400">
                          <Link
                            href={`/proyectos/${p.id}`}
                            className={focusRing}
                          >
                            {p.titulo}
                          </Link>
                        </h2>

                        <p className="font-body text-[#4E4A43] text-xs leading-relaxed line-clamp-3 font-light">
                          {p.descripcion}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-[#161513]/10 space-y-2.5 mt-2">
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          href={`/proyectos/${p.id}`}
                          className={`lux-btn justify-between !h-10 !pl-4 !pr-1.5 !text-[9.5px] ${focusRing}`}
                        >
                          <span className="rd-roll">
                            <span>Ver Dossier</span>
                            <span aria-hidden="true">Ver Dossier</span>
                          </span>
                          <span className="rd-btn__icon !w-6 !h-6 !bg-[#FCFBF8] text-[#161513]">
                            <ArrowUpRight className="w-3 h-3" />
                          </span>
                        </Link>

                        <WhatsAppLink
                          origen="catalogo"
                          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                            `Hola Estela (ALTUM SCI), solicito información y valor privado de la propiedad: ${p.titulo} (${p.ciudad}, Río Negro).`,
                          )}`}
                          className={`inline-flex items-center justify-center h-10 px-3 rounded-full border border-bronce/45 text-bronce hover:bg-[#161513] hover:text-[#FCFBF8] hover:border-[#161513] font-body text-[9.5px] uppercase tracking-[0.2em] transition-colors duration-400 ${focusRing}`}
                        >
                          Consultar
                        </WhatsAppLink>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          aria-pressed={enComparador}
                          disabled={comparadorLleno}
                          onClick={() => toggleComparar(p.id)}
                          aria-label={
                            enComparador
                              ? `Quitar ${p.titulo} de la comparación`
                              : `Agregar ${p.titulo} a la comparación`
                          }
                          className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border font-body text-[9.5px] tracking-[0.18em] uppercase transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${focusRing} ${
                            enComparador
                              ? "bg-[#9A783C]/15 text-[#9A783C] border-[#9A783C]"
                              : "border-[#161513]/15 text-[#5E584F] hover:border-[#9A783C] hover:text-[#9A783C]"
                          }`}
                        >
                          {enComparador ? (
                            <>
                              <Check className="w-3 h-3 shrink-0" />
                              <span>En lista</span>
                            </>
                          ) : (
                            <>
                              <Scale className="w-3 h-3 shrink-0" />
                              <span>Comparar</span>
                            </>
                          )}
                        </button>
                        <ShareButton
                          titulo={p.titulo}
                          path={`/proyectos/${p.id}`}
                          className="py-2 px-3 rounded-xl border border-[#161513]/15 text-[#5E584F] font-body text-[9.5px] tracking-[0.18em] uppercase hover:border-bronce hover:text-bronce transition-colors"
                        />
                      </div>
                    </div>
                  </article>
                </m.li>
              );
            })}
          </AnimatePresence>
        </m.ul>
      ) : (
        <div className="lux-surface rounded-3xl p-12 lg:p-16 text-center space-y-5">
          <p className="font-display text-2xl sm:text-3xl text-[#161513]">
            {sinFavoritos
              ? "Todavía no guardaste favoritos"
              : "No encontramos propiedades con esos criterios"}
          </p>
          <p className="font-body text-[#4E4A43] text-sm max-w-xl mx-auto font-light">
            {sinFavoritos
              ? "Seleccioná el corazón en cualquier propiedad de la cartera para guardarla aquí."
              : "Probá ajustando los filtros o escribinos directamente para acceder a propiedades reservadas off-market en Río Negro."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={limpiarFiltros}
              className={`px-6 py-3 rounded-full border border-[#161513]/20 text-[#161513] font-body text-[10px] tracking-[0.2em] uppercase hover:border-bronce hover:text-bronce transition-colors ${focusRing}`}
            >
              Ver toda la cartera
            </button>
            <WhatsAppLink
              origen="catalogo"
              href={waPrivado}
              className={`px-6 py-3 rounded-full bg-[#161513] text-[#FCFBF8] font-body text-[10px] font-semibold tracking-[0.2em] uppercase hover:bg-bronce transition-colors ${focusRing}`}
            >
              Consultar Cartera Off-Market
            </WhatsAppLink>
          </div>
        </div>
      )}

      <ComparadorPropiedades
        items={seleccionadas}
        onRemove={(id) => setComparar((prev) => prev.filter((x) => x !== id))}
        onClear={() => setComparar([])}
      />
    </div>
  );
}
