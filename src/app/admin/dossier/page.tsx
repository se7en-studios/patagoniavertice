"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  FileText,
  Printer,
  MessageCircle,
  Check,
  Search,
  MapPin,
  Maximize2,
  BedDouble,
  Bath,
  ShieldCheck,
  Sparkles,
  User,
  Lock,
  Copy,
} from "lucide-react";
import { Propiedad } from "@/lib/supabase/types";
import { useCRM } from "@/lib/use-crm";
import { matchPropiedadesParaCliente } from "@/lib/matching";

const CURATED_FALLBACK: Propiedad[] = [
  {
    id: "curated-cipolletti",
    titulo: "Residencia Contemporánea en Barrio Cerrado",
    tipo: "venta",
    estado: "disponible",
    ciudad: "Cipolletti",
    barrio: "La Falda / Costa Norte",
    ubicacion: "Cipolletti, Río Negro",
    precio: null,
    moneda: "USD",
    superficie_m2: 340,
    dormitorios: 4,
    banos: 4,
    descripcion:
      "Arquitectura de líneas puras con galería semicubierta, parque consolidado y escritura inmediata en el corredor residencial más buscado de Cipolletti.",
    imagenes: ["/luxury/cipolletti-villa.jpg"],
    caracteristicas: ["Seguridad 24 hs", "Escritura inmediata", "Piscina climatizada"],
    etiqueta_exclusiva: "Off-Market",
    destacado: true,
    publicado: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "curated-bariloche",
    titulo: "Casa de Lago & Bosque con Vista Panorámica",
    tipo: "venta",
    estado: "disponible",
    ciudad: "San Carlos de Bariloche",
    barrio: "Circuito Chico / Península San Pedro",
    ubicacion: "San Carlos de Bariloche, Río Negro",
    precio: null,
    moneda: "USD",
    superficie_m2: 290,
    dormitorios: 3,
    banos: 3,
    descripcion:
      "Refugio cordillerano de piedra y madera nativa con vistas abiertas al Nahuel Huapi, losa radiante y entorno de máxima privacidad.",
    imagenes: ["/luxury/bariloche-estate.jpg"],
    caracteristicas: ["Vista al lago", "Losa radiante", "Bosque nativo"],
    etiqueta_exclusiva: "Selección Privada",
    destacado: true,
    publicado: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "curated-roca",
    titulo: "Chacra Residencial & Productiva en Alto Valle",
    tipo: "chacra",
    estado: "disponible",
    ciudad: "General Roca",
    barrio: "Corredor de Chacras",
    ubicacion: "General Roca, Río Negro",
    precio: null,
    moneda: "USD",
    superficie_m2: 12000,
    dormitorios: 3,
    banos: 2,
    descripcion:
      "Hectárea parquizada con vivienda principal luminosa, riego por aspersión, arboleda añosa y acceso rápido sobre corredor consolidado.",
    imagenes: ["/luxury/roca-chacra.jpg"],
    caracteristicas: ["Riego automatizado", "Títulos perfectos", "Acceso consolidado"],
    destacado: true,
    publicado: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

function AdminDossierContent() {
  const searchParams = useSearchParams();
  const { clientes } = useCRM();
  const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
  const [loadingProps, setLoadingProps] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [clienteId, setClienteId] = useState<string>("custom");
  const [destinatarioNombre, setDestinatarioNombre] = useState("Familia / Inversor Privado");
  const [destinatarioTelefono, setDestinatarioTelefono] = useState("");
  const [destinatarioZona, setDestinatarioZona] = useState("Provincia de Río Negro");
  const [incluirPrecioPrivado, setIncluirPrecioPrivado] = useState(false);
  const [notaPersonal, setNotaPersonal] = useState(
    "Preparé esta selección reservada de propiedades en la Provincia de Río Negro en función de nuestra conversación. Cada activo cuenta con documentación verificada y posibilidad de coordinar visita privada o videollamada técnica.",
  );
  const [busqueda, setBusqueda] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [prefilledFromUrl, setPrefilledFromUrl] = useState(false);

  useEffect(() => {
    let active = true;
    const urlPropsParam = searchParams.get("propiedades") || "";
    const urlPropIds = urlPropsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    fetch("/api/admin/propiedades")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        const list: Propiedad[] = Array.isArray(json.data) ? json.data : [];
        if (list.length > 0) {
          setPropiedades(list);
          const matchedFromUrl = urlPropIds.filter((id) =>
            list.some((p) => p.id === id),
          );
          setSelectedIds(
            matchedFromUrl.length > 0
              ? matchedFromUrl
              : list.slice(0, 2).map((p) => p.id),
          );
          setUsingFallback(false);
        } else {
          setPropiedades(CURATED_FALLBACK);
          setSelectedIds(CURATED_FALLBACK.slice(0, 2).map((p) => p.id));
          setUsingFallback(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setPropiedades(CURATED_FALLBACK);
        setSelectedIds(CURATED_FALLBACK.slice(0, 2).map((p) => p.id));
        setUsingFallback(true);
      })
      .finally(() => {
        if (active) setLoadingProps(false);
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  useEffect(() => {
    if (prefilledFromUrl || clientes.length === 0) return;
    const urlCliente = searchParams.get("cliente");
    if (!urlCliente) return;
    const found = clientes.find((c) => c.id === urlCliente);
    if (found) {
      setClienteId(found.id);
      setDestinatarioNombre(found.nombre);
      setDestinatarioTelefono(found.telefono || "");
      setDestinatarioZona(found.zona_interes || "Provincia de Río Negro");
      setPrefilledFromUrl(true);
    }
  }, [clientes, searchParams, prefilledFromUrl]);

  const handleSelectCliente = (id: string) => {
    setClienteId(id);
    if (id === "custom") return;
    const c = clientes.find((item) => item.id === id);
    if (c) {
      setDestinatarioNombre(c.nombre);
      setDestinatarioTelefono(c.telefono || "");
      setDestinatarioZona(c.zona_interes || "Provincia de Río Negro");
    }
  };

  const handleAutoMatchCliente = () => {
    const c = clientes.find((item) => item.id === clienteId);
    if (!c) {
      setToast("Seleccioná primero un cliente del CRM para buscar compatibles.");
      return;
    }
    const matches = matchPropiedadesParaCliente(c, propiedades, 3);
    if (matches.length === 0) {
      setToast("No se encontraron propiedades compatibles en el catálogo actual.");
      return;
    }
    setSelectedIds(matches.map((m) => m.propiedad.id));
    setToast(`Seleccionadas ${matches.length} propiedad(es) compatibles para ${c.nombre}.`);
  };

  const toggleProp = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const propsFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return propiedades;
    return propiedades.filter((p) =>
      `${p.titulo} ${p.ciudad} ${p.barrio || ""} ${p.tipo || ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [propiedades, busqueda]);

  const seleccionadas = useMemo(
    () => propiedades.filter((p) => selectedIds.includes(p.id)),
    [propiedades, selectedIds],
  );

  const fechaHoy = useMemo(
    () =>
      new Date().toLocaleDateString("es-AR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [],
  );

  const codigoDossier = useMemo(() => {
    const y = new Date().getFullYear();
    const m = String(new Date().getMonth() + 1).padStart(2, "0");
    return `ALT-${y}${m}-${String(seleccionadas.length).padStart(2, "0")}`;
  }, [seleccionadas.length]);

  const handlePrint = () => {
    if (seleccionadas.length === 0) {
      setToast("Seleccioná al menos una propiedad para imprimir el dossier.");
      return;
    }
    window.print();
  };

  const handleWhatsAppShare = () => {
    if (seleccionadas.length === 0) {
      setToast("Seleccioná al menos una propiedad para enviar el resumen.");
      return;
    }
    const primerNombre = destinatarioNombre.trim().split(/\s+/)[0] || "Hola";
    const itemsText = seleccionadas
      .map((p, idx) => {
        const valor =
          incluirPrecioPrivado && p.precio && p.precio > 0
            ? ` · ${p.moneda || "USD"} ${p.precio.toLocaleString("es-AR")}`
            : " · Valor privado";
        const sup = p.superficie_m2 ? ` · ${p.superficie_m2} m²` : "";
        return `${idx + 1}. *${p.titulo}* (${p.ciudad}, Río Negro${sup}${valor})`;
      })
      .join("\n");

    const msg = `Hola ${primerNombre}, te comparto el dossier privado *${codigoDossier}* preparado por Estela Mari Rojas (ALTUM SCI · Mat. 35 RP 2026):\n\n${itemsText}\n\n${notaPersonal}\n\nQuedo a tu disposición para coordinar visita privada o enviarte el PDF completo.`;
    const digits = destinatarioTelefono.replace(/\D/g, "");
    const url = digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopySummary = async () => {
    if (seleccionadas.length === 0) {
      setToast("Seleccioná al menos una propiedad antes de copiar.");
      return;
    }
    const primerNombre = destinatarioNombre.trim().split(" ")[0] || "Hola";
    const itemsText = seleccionadas
      .map((p, idx) => {
        const valor =
          incluirPrecioPrivado && p.precio
            ? ` · ${p.moneda || "USD"} ${p.precio.toLocaleString("es-AR")} (Privado)`
            : " · Valor privado";
        const sup = p.superficie_m2 ? ` · ${p.superficie_m2} m²` : "";
        return `${idx + 1}. ${p.titulo} (${p.ciudad}, Río Negro${sup}${valor})`;
      })
      .join("\n");
    const text = `Hola ${primerNombre}, te comparto el dossier privado ${codigoDossier} preparado por Estela Mari Rojas (ALTUM SCI · Mat. 35 RP 2026):\n\n${itemsText}\n\n${notaPersonal}`;
    try {
      await navigator.clipboard.writeText(text);
      setToast("Resumen del dossier copiado al portapapeles.");
    } catch {
      setToast("No se pudo copiar automáticamente al portapapeles.");
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          className="dossier-no-print fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-[#9A783C]/40 bg-[#161513] px-4 py-3 text-xs text-[#F7F4EE] shadow-2xl"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#9A783C] hover:text-[#F7F4EE] font-semibold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Estilos específicos de impresión A4 para que solo salga el Dossier */}
      <style jsx global>{`
        @media print {
          body {
            background: #ffffff !important;
          }
          aside,
          header,
          .dossier-no-print {
            display: none !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
          }
          .dossier-sheet {
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            max-width: 100% !important;
            margin: 0 !important;
          }
          .dossier-card {
            break-inside: avoid;
          }
        }
      `}</style>

      {/* Cabecera */}
      <div className="dossier-no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9A783C]">
            Private Office · Presentación Comercial
          </span>
          <h1 className="font-display text-3xl font-semibold text-[#161513] mt-1">
            Generador de Dossiers Privados
          </h1>
          <p className="text-xs text-[#4E4A43] mt-1 max-w-2xl">
            Armá una presentación editorial personalizada en PDF o WhatsApp para un
            comprador o inversor en menos de un minuto, con firma colegiada de Estela Mari Rojas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {clienteId !== "custom" && (
            <button
              type="button"
              onClick={handleAutoMatchCliente}
              className="inline-flex items-center gap-2 rounded-xl border border-[#9A783C]/45 bg-[#9A783C]/10 px-3.5 py-2.5 text-xs font-semibold text-[#9A783C] hover:bg-[#9A783C] hover:text-[#FCFBF8] transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Auto-elegir compatibles
            </button>
          )}
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-2 rounded-xl border border-[#161513]/[0.14] bg-[#FCFBF8] px-3.5 py-2.5 text-xs font-medium text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
          >
            <Copy className="h-3.5 w-3.5" />
            Copiar resumen
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-[#052e14] hover:bg-[#2fe074] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Enviar por WhatsApp
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-[#161513] px-5 py-2.5 text-xs font-semibold text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </button>
        </div>
      </div>

      {/* Layout Split: Configurador (izq) + Hoja A4 en vivo (der) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Panel Izquierdo: Configuración */}
        <section className="dossier-no-print xl:col-span-5 space-y-5">
          {/* 1. Destinatario */}
          <div className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-5 space-y-4 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#9A783C]" />
              <h2 className="font-display text-lg font-semibold text-[#161513]">
                1. Destinatario
              </h2>
            </div>

            {clientes.length > 0 && (
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5E584F] mb-1.5">
                  Elegir desde Cartera CRM
                </label>
                <select
                  value={clienteId}
                  onChange={(e) => handleSelectCliente(e.target.value)}
                  className="w-full rounded-xl border border-[#161513]/[0.14] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                >
                  <option value="custom">— Destinatario manual —</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} · {c.zona_interes || "Río Negro"}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5E584F] mb-1">
                  Nombre / Familia
                </label>
                <input
                  type="text"
                  value={destinatarioNombre}
                  onChange={(e) => setDestinatarioNombre(e.target.value)}
                  className="w-full rounded-xl border border-[#161513]/[0.14] bg-[#F7F4EE] px-3 py-2 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5E584F] mb-1">
                  WhatsApp (opcional)
                </label>
                <input
                  type="text"
                  value={destinatarioTelefono}
                  onChange={(e) => setDestinatarioTelefono(e.target.value)}
                  placeholder="+54 9 299 ..."
                  className="w-full rounded-xl border border-[#161513]/[0.14] bg-[#F7F4EE] px-3 py-2 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5E584F] mb-1">
                Nota personal de portada
              </label>
              <textarea
                rows={3}
                value={notaPersonal}
                onChange={(e) => setNotaPersonal(e.target.value)}
                className="w-full rounded-xl border border-[#161513]/[0.14] bg-[#F7F4EE] px-3 py-2 text-xs text-[#161513] leading-relaxed focus:border-[#9A783C] focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-2.5 rounded-2xl border border-[#9A783C]/30 bg-[#9A783C]/8 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={incluirPrecioPrivado}
                onChange={(e) => setIncluirPrecioPrivado(e.target.checked)}
                className="mt-0.5 accent-[#9A783C]"
              />
              <span className="text-[11px] text-[#161513] leading-snug">
                <strong className="font-semibold">
                  Incluir valor privado confidencial solo en este dossier
                </strong>
                <span className="block text-[#5E584F] mt-0.5">
                  Si está desactivado, se imprimirá &ldquo;Valor privado bajo consulta&rdquo;
                  siguiendo la política editorial de ALTUM SCI.
                </span>
              </span>
            </label>
          </div>

          {/* 2. Selector de Propiedades */}
          <div className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-5 space-y-3.5 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#9A783C]" />
                <h2 className="font-display text-lg font-semibold text-[#161513]">
                  2. Propiedades ({seleccionadas.length})
                </h2>
              </div>
              {usingFallback && (
                <span className="rounded-full bg-[#EFEAE0] px-2.5 py-0.5 text-[10px] text-[#5E584F]">
                  Cartera demo
                </span>
              )}
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#5E584F] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por ciudad, barrio o título..."
                className="w-full rounded-xl border border-[#161513]/[0.14] bg-[#F7F4EE] pl-9 pr-3 py-2 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
              />
            </div>

            {loadingProps ? (
              <p className="text-xs text-[#5E584F] py-6 text-center">
                Cargando catálogo de propiedades...
              </p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {propsFiltradas.map((p) => {
                  const checked = selectedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleProp(p.id)}
                      className={`w-full flex items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                        checked
                          ? "border-[#9A783C] bg-[#9A783C]/10"
                          : "border-[#161513]/[0.08] bg-[#F7F4EE]/70 hover:border-[#161513]/20"
                      }`}
                    >
                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          checked
                            ? "border-[#9A783C] bg-[#9A783C] text-[#FCFBF8]"
                            : "border-[#161513]/25 bg-[#FCFBF8]"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#161513] truncate">
                          {p.titulo}
                        </p>
                        <p className="text-[11px] text-[#5E584F] truncate">
                          {p.ciudad}
                          {p.barrio ? ` · ${p.barrio}` : ""}
                          {p.superficie_m2 ? ` · ${p.superficie_m2} m²` : ""}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Panel Derecho: Vista Previa A4 Editorial */}
        <section className="xl:col-span-7">
          <div className="dossier-sheet rounded-3xl border border-[#161513]/[0.12] bg-[#FCFBF8] p-7 sm:p-10 shadow-[0_24px_60px_-36px_rgba(22,21,19,0.22)] space-y-8">
            {/* Membrete ALTUM SCI */}
            <header className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#161513]/[0.12]">
              <div className="flex items-center gap-3.5">
                <div className="rounded-xl border border-[#161513]/[0.1] bg-[#F7F4EE] px-2.5 py-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo-altum-crop.png"
                    alt="ALTUM SCI"
                    className="h-7 w-auto object-contain"
                  />
                </div>
                <div>
                  <p className="font-display text-xl tracking-[0.14em] uppercase text-[#161513]">
                    ALTUM <span className="text-[#9A783C]">SCI</span>
                  </p>
                  <p className="text-[9.5px] uppercase tracking-[0.22em] text-[#5E584F]">
                    Private Real Estate Office · Río Negro
                  </p>
                </div>
              </div>
              <div className="text-right text-[11px] text-[#4E4A43]">
                <p className="font-mono font-semibold text-[#9A783C]">
                  DOSSIER {codigoDossier}
                </p>
                <p>{fechaHoy}</p>
                <p className="text-[10px] text-[#5E584F]">Documento Confidencial</p>
              </div>
            </header>

            {/* Portada / Carta Personal */}
            <div className="rounded-2xl bg-[#F7F4EE] border border-[#161513]/[0.08] p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A783C]">
                  <Sparkles className="h-3 w-3" />
                  Preparado especialmente para
                </span>
                <span className="text-[11px] text-[#5E584F]">{destinatarioZona}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#161513]">
                {destinatarioNombre || "Cliente Privado"}
              </h2>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#4E4A43] whitespace-pre-line">
                {notaPersonal}
              </p>
            </div>

            {/* Fichas de Propiedades Seleccionadas */}
            {seleccionadas.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#161513]/20 p-10 text-center text-xs text-[#5E584F]">
                Seleccioná al menos una propiedad en la columna izquierda para armar el dossier.
              </div>
            ) : (
              <div className="space-y-6">
                {seleccionadas.map((p, idx) => {
                  const img = p.imagenes?.[0] || "/luxury/cipolletti-villa.jpg";
                  const mostrarValor = Boolean(incluirPrecioPrivado && p.precio && p.precio > 0);
                  return (
                    <article
                      key={p.id}
                      className="dossier-card rounded-2xl border border-[#161513]/[0.1] bg-[#FFFFFF] overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-5 relative min-h-[190px] bg-[#EFEAE0]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img}
                          alt={p.titulo}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-[#161513]/80 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#FCFBF8]">
                          Opción {String(idx + 1).padStart(2, "0")}
                        </span>
                        {p.etiqueta_exclusiva && (
                          <span className="absolute bottom-3 left-3 rounded-full bg-[#9A783C] px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#FCFBF8]">
                            {p.etiqueta_exclusiva}
                          </span>
                        )}
                      </div>

                      <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-3">
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#9A783C]">
                            <MapPin className="h-3 w-3" />
                            <span>
                              {p.ciudad}
                              {p.barrio ? ` · ${p.barrio}` : ""}
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-semibold text-[#161513] leading-snug">
                            {p.titulo}
                          </h3>
                          {p.descripcion && (
                            <p className="text-xs text-[#4E4A43] leading-relaxed line-clamp-3">
                              {p.descripcion}
                            </p>
                          )}
                        </div>

                        <div className="space-y-3 pt-2 border-t border-[#161513]/[0.08]">
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#4E4A43]">
                            {p.superficie_m2 && (
                              <span className="inline-flex items-center gap-1">
                                <Maximize2 className="h-3 w-3 text-[#9A783C]" />
                                {p.superficie_m2} m²
                              </span>
                            )}
                            {p.dormitorios && (
                              <span className="inline-flex items-center gap-1">
                                <BedDouble className="h-3 w-3 text-[#9A783C]" />
                                {p.dormitorios} dorm.
                              </span>
                            )}
                            {p.banos && (
                              <span className="inline-flex items-center gap-1">
                                <Bath className="h-3 w-3 text-[#9A783C]" />
                                {p.banos} baños
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#161513]">
                              <Lock className="h-3 w-3 text-[#9A783C]" />
                              {mostrarValor && p.precio
                                ? `${p.moneda || "USD"} ${p.precio.toLocaleString("es-AR")}`
                                : "Valor privado bajo consulta"}
                            </span>
                            <span className="text-[10px] uppercase tracking-[0.16em] text-[#5E584F]">
                              {p.tipo || "venta"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pie y Firma Colegiada */}
            <footer className="pt-6 border-t border-[#161513]/[0.12] flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/estela-avatar.jpg"
                  alt="Estela Mari Rojas"
                  className="h-11 w-11 rounded-full object-cover ring-1 ring-[#9A783C]/60"
                />
                <div>
                  <p className="font-display text-base font-semibold text-[#161513]">
                    Estela Mari Rojas
                  </p>
                  <p className="text-[11px] text-[#4E4A43]">
                    Martillera y Corredora Pública Colegiada · Mat. 35 RP 2026
                  </p>
                </div>
              </div>
              <div className="text-right text-[11px] text-[#5E584F] space-y-0.5">
                <p className="inline-flex items-center gap-1.5 text-[#9A783C] font-medium">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Colegio de Martilleros de Río Negro
                </p>
                <p>+54 9 299 609-5742 · altumsci@gmail.com</p>
              </div>
            </footer>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function AdminDossierPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 rounded-3xl bg-[#F7F4EE] animate-pulse" />
      }
    >
      <AdminDossierContent />
    </Suspense>
  );
}
