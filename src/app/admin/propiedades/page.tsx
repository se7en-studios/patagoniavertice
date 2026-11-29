"use client";

import { Suspense, useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Building2,
  Plus,
  Search,
  Star,
  Edit2,
  Trash2,
  MapPin,
  Check,
  X,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Upload,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { Propiedad } from "@/lib/supabase/types";
import {
  AdminConfirmModal,
  AdminErrorBanner,
  compressImageToDataUrl,
  exportCsv,
} from "@/components/admin/AdminUI";

const IMAGENES_DISPONIBLES = [
  { url: "/luxury/cipolletti-villa.jpg", label: "Residencia Cipolletti" },
  { url: "/luxury/bariloche-estate.jpg", label: "Residencia Bariloche" },
  { url: "/luxury/roca-chacra.jpg", label: "Chacra Alto Valle" },
  { url: "/casa.avif", label: "Casa Contemporánea" },
  { url: "/noche.avif", label: "Departamento / Semipiso" },
  { url: "/bosque.avif", label: "Cordillera / Campo" },
];

const CARACTERISTICAS_SUGERIDAS = [
  "Escritura inmediata",
  "Barrio cerrado · Seguridad 24 hs",
  "Vista panorámica",
  "Piscina climatizada",
  "Quincho / Parrilla",
  "Cochera doble",
  "Calefacción central",
  "Derecho de riego (DPA)",
];

function AdminPropiedadesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [propiedades, setPropiedades] = useState<Propiedad[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroCiudad, setFiltroCiudad] = useState("todas");
  const [filtroVisibilidad, setFiltroVisibilidad] = useState<
    "todas" | "publicadas" | "pausadas" | "destacadas"
  >("todas");
  const [busqueda, setBusqueda] = useState("");
  const [notification, setNotification] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    id: string;
    titulo: string;
  } | null>(null);
  const [nuevaCaract, setNuevaCaract] = useState("");
  const [nuevaUrlFoto, setNuevaUrlFoto] = useState("");
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  // Form State
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    tipo: "venta",
    estado: "disponible",
    precio: "",
    moneda: "USD",
    superficie_m2: "",
    ambientes: "",
    dormitorios: "",
    banos: "",
    caracteristicas: [] as string[],
    video_url: "",
    maps_url: "",
    etiqueta_exclusiva: "",
    ciudad: "Cipolletti",
    barrio: "",
    ubicacion: "Provincia de Río Negro",
    imagenes: ["/luxury/cipolletti-villa.jpg"],
    destacado: true,
    publicado: true,
  });

  const cargarPropiedades = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/admin/propiedades");
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.data)) {
        setPropiedades(data.data);
      } else {
        setApiError(
          data.error ||
            "No se pudieron cargar las propiedades. Verificá la conexión a Firestore.",
        );
      }
    } catch {
      setApiError("No se pudo conectar con /api/admin/propiedades.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPropiedades();
  }, []);

  useEffect(() => {
    const action = searchParams.get("action");
    const edit = searchParams.get("edit");

    if (action === "new") {
      resetForm();
      setModalOpen(true);
    } else if (edit && propiedades.length > 0) {
      const target = propiedades.find((p) => p.id === edit);
      if (target) {
        prefillForm(target);
        setModalOpen(true);
      }
    }
  }, [searchParams, propiedades]);

  const resetForm = () => {
    setEditingId(null);
    setFormError(null);
    setNuevaCaract("");
    setNuevaUrlFoto("");
    setForm({
      titulo: "",
      descripcion: "",
      tipo: "venta",
      estado: "disponible",
      precio: "",
      moneda: "USD",
      superficie_m2: "",
      ambientes: "",
      dormitorios: "",
      banos: "",
      caracteristicas: [],
      video_url: "",
      maps_url: "",
      etiqueta_exclusiva: "",
      ciudad: "Cipolletti",
      barrio: "",
      ubicacion: "Provincia de Río Negro",
      imagenes: ["/luxury/cipolletti-villa.jpg"],
      destacado: false,
      publicado: true,
    });
  };

  const prefillForm = (p: Propiedad, asDuplicate = false) => {
    setEditingId(asDuplicate ? null : p.id);
    setFormError(null);
    setNuevaCaract("");
    setNuevaUrlFoto("");
    setForm({
      titulo: asDuplicate ? `${p.titulo} (Copia)` : p.titulo || "",
      descripcion: p.descripcion || "",
      tipo: p.tipo || "lote",
      estado: p.estado || "disponible",
      precio: p.precio ? String(p.precio) : "",
      moneda: p.moneda || "USD",
      superficie_m2: p.superficie_m2 ? String(p.superficie_m2) : "",
      ambientes: p.ambientes || "",
      dormitorios: p.dormitorios != null ? String(p.dormitorios) : "",
      banos: p.banos != null ? String(p.banos) : "",
      caracteristicas: Array.isArray(p.caracteristicas)
        ? p.caracteristicas
        : [],
      video_url: p.video_url || "",
      maps_url: p.maps_url || "",
      etiqueta_exclusiva: p.etiqueta_exclusiva || "",
      ciudad: p.ciudad || "Cipolletti",
      barrio: p.barrio || "",
      ubicacion: p.ubicacion || "",
      imagenes:
        p.imagenes && p.imagenes.length > 0
          ? p.imagenes
          : ["/luxury/cipolletti-villa.jpg"],
      destacado: asDuplicate ? false : Boolean(p.destacado),
      publicado: asDuplicate ? false : p.publicado !== false,
    });
  };

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const agregarCaracteristica = (raw: string) => {
    const clean = raw.trim();
    if (!clean || form.caracteristicas.includes(clean)) return;
    setForm((prev) => ({
      ...prev,
      caracteristicas: [...prev.caracteristicas, clean],
    }));
  };

  const handleSubirFotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setSubiendoFoto(true);
    setFormError(null);
    try {
      const added: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        if (!file.type.startsWith("image/")) continue;
        const dataUrl = await compressImageToDataUrl(file);
        added.push(dataUrl);
      }
      if (added.length > 0) {
        setForm((prev) => ({
          ...prev,
          imagenes: [...prev.imagenes, ...added].slice(0, 15),
        }));
      }
    } catch {
      setFormError("No se pudo procesar alguna imagen. Probá con JPG o PNG.");
    } finally {
      setSubiendoFoto(false);
    }
  };

  const moverFoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= form.imagenes.length) return;
    setForm((prev) => {
      const next = [...prev.imagenes];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, imagenes: next };
    });
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setFormError(null);

    try {
      const body = {
        id: editingId || undefined,
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        tipo: form.tipo,
        estado: form.estado,
        precio: form.precio ? parseFloat(form.precio) : null,
        moneda: form.moneda,
        superficie_m2: form.superficie_m2 ? parseFloat(form.superficie_m2) : null,
        ambientes: form.ambientes.trim() || null,
        dormitorios: form.dormitorios ? parseInt(form.dormitorios, 10) : null,
        banos: form.banos ? parseInt(form.banos, 10) : null,
        caracteristicas: form.caracteristicas,
        video_url: form.video_url.trim() || null,
        maps_url: form.maps_url.trim() || null,
        etiqueta_exclusiva: form.etiqueta_exclusiva.trim() || null,
        ciudad: form.ciudad,
        barrio: form.barrio.trim() || null,
        ubicacion: form.ubicacion.trim() || null,
        imagenes:
          form.imagenes.length > 0
            ? form.imagenes
            : ["/luxury/cipolletti-villa.jpg"],
        destacado: form.destacado,
        publicado: form.publicado,
      };

      const res = await fetch("/api/admin/propiedades", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        notify(
          editingId
            ? "Propiedad actualizada correctamente"
            : "Propiedad creada con éxito",
        );
        setModalOpen(false);
        resetForm();
        cargarPropiedades();
        router.replace("/admin/propiedades");
      } else {
        setFormError(data.error || "Ocurrió un error al guardar");
      }
    } catch {
      setFormError("Error al conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  };

  const handleToggleDestacado = async (p: Propiedad) => {
    const nuevoDestacado = !p.destacado;
    setPropiedades((prev) =>
      prev.map((item) =>
        item.id === p.id ? { ...item, destacado: nuevoDestacado } : item,
      ),
    );

    try {
      const res = await fetch("/api/admin/propiedades", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id, destacado: nuevoDestacado }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        notify(
          nuevoDestacado
            ? `"${p.titulo}" ahora aparece en Portada`
            : `"${p.titulo}" quitada de Portada`,
        );
      } else {
        throw new Error(data.error);
      }
    } catch {
      cargarPropiedades();
    }
  };

  const handleTogglePublicado = async (p: Propiedad) => {
    const nuevoPublicado = !p.publicado;
    setPropiedades((prev) =>
      prev.map((item) =>
        item.id === p.id ? { ...item, publicado: nuevoPublicado } : item,
      ),
    );

    try {
      const res = await fetch("/api/admin/propiedades", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id, publicado: nuevoPublicado }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        notify(
          nuevoPublicado
            ? `"${p.titulo}" ahora es pública en el sitio`
            : `"${p.titulo}" pausada (oculta del sitio)`,
        );
      } else {
        throw new Error(data.error);
      }
    } catch {
      cargarPropiedades();
    }
  };

  const ejecutarEliminar = async () => {
    if (!confirmDelete) return;
    const { id, titulo } = confirmDelete;
    setConfirmDelete(null);
    setPropiedades((prev) => prev.filter((p) => p.id !== id));

    try {
      const res = await fetch(`/api/admin/propiedades?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        notify(`"${titulo}" fue eliminada.`);
      } else {
        setApiError(data.error || "No se pudo eliminar la propiedad");
        cargarPropiedades();
      }
    } catch {
      setApiError("Error de conexión al eliminar la propiedad");
      cargarPropiedades();
    }
  };

  const ciudadesDisponibles = useMemo(() => {
    const base = [
      "Cipolletti",
      "San Carlos de Bariloche",
      "General Roca",
      "Catriel",
      "Viedma",
      "Las Grutas",
    ];
    const set = new Set<string>(base);
    for (const p of propiedades) {
      if (p.ciudad) set.add(p.ciudad);
    }
    return Array.from(set);
  }, [propiedades]);

  const propiedadesFiltradas = useMemo(() => {
    return propiedades.filter((p) => {
      if (filtroTipo !== "todos" && p.tipo !== filtroTipo) return false;
      if (
        filtroCiudad !== "todas" &&
        (p.ciudad || "").toLowerCase() !== filtroCiudad.toLowerCase()
      ) {
        return false;
      }
      if (filtroVisibilidad === "publicadas" && !p.publicado) return false;
      if (filtroVisibilidad === "pausadas" && p.publicado) return false;
      if (filtroVisibilidad === "destacadas" && !p.destacado) return false;
      if (busqueda) {
        const q = busqueda.toLowerCase();
        const coincideTitulo = p.titulo?.toLowerCase().includes(q);
        const coincideCiudad = p.ciudad?.toLowerCase().includes(q);
        const coincideBarrio = p.barrio?.toLowerCase().includes(q);
        if (!coincideTitulo && !coincideCiudad && !coincideBarrio) return false;
      }
      return true;
    });
  }, [propiedades, filtroTipo, filtroCiudad, filtroVisibilidad, busqueda]);

  const totalPublicadas = propiedades.filter((p) => p.publicado).length;
  const totalDestacadas = propiedades.filter((p) => p.destacado).length;
  const totalPausadas = propiedades.length - totalPublicadas;

  const handleExportarCsv = () => {
    exportCsv(
      `altum-propiedades-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Título",
        "Ciudad",
        "Barrio",
        "Tipo",
        "Estado",
        "Superficie m2",
        "Publicada",
        "Portada",
      ],
      propiedadesFiltradas.map((p) => [
        p.titulo,
        p.ciudad ?? "",
        p.barrio ?? "",
        p.tipo ?? "",
        p.estado ?? "",
        p.superficie_m2 ?? "",
        p.publicado ? "Sí" : "No",
        p.destacado ? "Sí" : "No",
      ]),
    );
    notify(`Exportadas ${propiedadesFiltradas.length} propiedades a CSV.`);
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#9A783C]">
            Catálogo &amp; Lotes
          </span>
          <h1 className="font-display text-3xl lg:text-4xl font-medium text-[#161513] mt-1">
            Gestión de propiedades
          </h1>
          <p className="text-sm text-[#5E584F] mt-1">
            Publicá, editá precios privados, características y visibilidad en la landing.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={handleExportarCsv}
            disabled={propiedadesFiltradas.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] px-4 py-3 text-[12px] text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-dorado px-5 py-3 text-[12px] font-semibold text-tierra shadow-[0_10px_24px_-10px_rgba(184,150,90,0.8)] hover:bg-[#9A783C] transition-all hover:-translate-y-px"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>Nueva propiedad</span>
          </button>
        </div>
      </div>

      {/* KPIs rápidos del catálogo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setFiltroVisibilidad("todas")}
          className={`rounded-2xl border p-4 text-left transition-colors ${
            filtroVisibilidad === "todas"
              ? "border-[#9A783C] bg-[#EFEAE0]/70"
              : "border-[#161513]/[0.09] bg-[#FCFBF8]"
          }`}
        >
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#5E584F]">
            Total en cartera
          </span>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#161513] tabular-nums">
            {propiedades.length}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setFiltroVisibilidad("publicadas")}
          className={`rounded-2xl border p-4 text-left transition-colors ${
            filtroVisibilidad === "publicadas"
              ? "border-[#9A783C] bg-[#EFEAE0]/70"
              : "border-[#161513]/[0.09] bg-[#FCFBF8]"
          }`}
        >
          <span className="text-[10px] uppercase tracking-[0.18em] text-emerald-800">
            Publicadas
          </span>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#161513] tabular-nums">
            {totalPublicadas}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setFiltroVisibilidad("destacadas")}
          className={`rounded-2xl border p-4 text-left transition-colors ${
            filtroVisibilidad === "destacadas"
              ? "border-[#9A783C] bg-[#EFEAE0]/70"
              : "border-[#161513]/[0.09] bg-[#FCFBF8]"
          }`}
        >
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#9A783C]">
            En portada
          </span>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#9A783C] tabular-nums">
            {totalDestacadas}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setFiltroVisibilidad("pausadas")}
          className={`rounded-2xl border p-4 text-left transition-colors ${
            filtroVisibilidad === "pausadas"
              ? "border-[#9A783C] bg-[#EFEAE0]/70"
              : "border-[#161513]/[0.09] bg-[#FCFBF8]"
          }`}
        >
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#5E584F]">
            Pausadas / borrador
          </span>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#161513] tabular-nums">
            {totalPausadas}
          </p>
        </button>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-50 p-4 text-xs font-medium text-emerald-900">
          <Check className="h-4 w-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      <AdminErrorBanner message={apiError} onRetry={cargarPropiedades} />

      {/* Filter and Search Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-2.5">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: "todos", label: "Todas" },
            { id: "lote", label: "Lotes" },
            { id: "venta", label: "Casas" },
            { id: "alquiler", label: "Alquileres" },
            { id: "desarrollo", label: "Inversión" },
            { id: "chacra", label: "Chacras" },
          ].map((tab) => {
            const active = filtroTipo === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFiltroTipo(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-[12px] transition-colors ${
                  active
                    ? "bg-[#161513] text-[#F7F4EE] font-medium"
                    : "text-[#5E584F] hover:text-[#161513] hover:bg-[#F7F4EE]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            value={filtroCiudad}
            onChange={(e) => setFiltroCiudad(e.target.value)}
            aria-label="Filtrar por plaza de Río Negro"
            className="rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
          >
            <option value="todas">Todas las plazas (Río Negro)</option>
            {ciudadesDisponibles.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <label className="relative block sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E584F]" />
            <input
              type="text"
              placeholder="Buscar por título, ciudad o barrio..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full rounded-xl border border-[#161513]/[0.09] bg-[#F7F4EE] py-2.5 pl-9 pr-3 text-[13px] text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Properties Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-96 rounded-3xl bg-[#F7F4EE] animate-pulse"
            />
          ))}
        </div>
      ) : propiedadesFiltradas.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#161513]/[0.12] py-20 text-center">
          <Building2 className="mx-auto h-9 w-9 text-[#161513]/25" strokeWidth={1.5} />
          <p className="mt-3 text-sm text-[#5E584F]">
            No se encontraron propiedades con el filtro actual.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {propiedadesFiltradas.map((p) => {
            const img =
              p.imagenes && p.imagenes.length > 0
                ? p.imagenes[0]
                : "/luxury/cipolletti-villa.jpg";

            return (
              <article
                key={p.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] hover:border-[#9A783C]/45 transition-all duration-300 shadow-lg"
              >
                <div>
                  {/* Photo & Badges */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-navy-950">
                    <Image
                      src={img}
                      alt={p.titulo}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A1020] via-black/30 to-black/30" />

                    {/* Top tags */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-dorado px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-tierra shadow-md">
                        {p.tipo || "lote"}
                      </span>
                      {p.destacado && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#161513]/50 backdrop-blur-md px-2 py-1 text-[10px] font-medium tracking-wider text-[#9A783C] border border-[#9A783C]/45">
                          <Star className="h-3 w-3 fill-[#9A783C]" />
                          Portada
                        </span>
                      )}
                    </div>

                    {/* Visibility status top right */}
                    <button
                      type="button"
                      onClick={() => handleTogglePublicado(p)}
                      title={p.publicado ? "Visible en la web" : "Oculta de la web"}
                      className={`absolute top-3 right-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium backdrop-blur-md transition-colors ${
                        p.publicado
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-500/40"
                          : "bg-black/80 text-[#5E584F] border border-[#161513]/[0.12]"
                      }`}
                    >
                      {p.publicado ? (
                        <>
                          <Eye className="h-3 w-3" />
                          <span>Pública</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" />
                          <span>Pausada</span>
                        </>
                      )}
                    </button>

                    {/* Price bottom */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                      <span className="font-display text-2xl font-bold text-[#161513] drop-shadow-md">
                        {p.precio
                          ? `${p.moneda || "USD"} ${p.precio.toLocaleString("es-AR")}`
                          : "Consultar"}
                      </span>
                      {p.superficie_m2 && (
                        <span className="text-[11px] font-medium text-[#4E4A43] backdrop-blur-sm bg-black/40 px-2 py-0.5 rounded-md">
                          {p.superficie_m2} m²
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Info Content */}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#5E584F]">
                      <MapPin className="h-3.5 w-3.5 text-[#9A783C] shrink-0" />
                      <span className="truncate">
                        {p.barrio ? `${p.barrio}, ` : ""}
                        {p.ciudad}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-semibold text-[#161513] group-hover:text-[#9A783C] transition-colors line-clamp-1">
                      {p.titulo}
                    </h3>

                    <p className="text-xs text-[#4E4A43] line-clamp-2 leading-relaxed">
                      {p.descripcion || "Sin descripción cargada."}
                    </p>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-4 border-t border-[#161513]/[0.08] bg-[#F7F4EE]/80 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleDestacado(p)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition-colors ${
                      p.destacado
                        ? "bg-[#9A783C]/15 text-[#9A783C] border border-[#9A783C]/45"
                        : "text-[#5E584F] hover:text-[#161513] hover:bg-[#EFEAE0]/80"
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${p.destacado ? "fill-[#9A783C]" : ""}`}
                    />
                    <span>{p.destacado ? "En portada" : "Destacar"}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {p.publicado && (
                      <a
                        href={`/proyectos/${p.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-[#161513]/[0.12] p-1.5 text-[#4E4A43] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
                        title="Ver ficha pública"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        prefillForm(p, true);
                        setModalOpen(true);
                      }}
                      className="rounded-xl border border-[#161513]/[0.12] p-1.5 text-[#4E4A43] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
                      title="Duplicar propiedad"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        prefillForm(p);
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#161513]/[0.12] px-3 py-1.5 text-[#161513] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ id: p.id, titulo: p.titulo })
                      }
                      className="rounded-xl border border-transparent p-1.5 text-red-600/75 hover:text-red-700 hover:bg-red-500/10 transition-colors"
                      title="Eliminar propiedad"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ── Modal Formulario Crear / Editar ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-[#161513]/55 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl border border-[#161513]/[0.12] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] p-6 md:p-8 my-8 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#161513]/[0.12] pb-4 mb-6">
              <div>
                <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#9A783C]">
                  {editingId ? "Actualizar Inmueble" : "Nueva Publicación"}
                </span>
                <h2 className="font-display text-2xl text-[#161513] font-medium mt-1">
                  {editingId ? "Editar Propiedad" : "Publicar Propiedad"}
                </h2>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-[#5E584F] hover:text-[#161513] hover:bg-[#EFEAE0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleGuardar} className="space-y-5">
              {/* Título */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#9A783C] mb-1.5">
                  Título de la Propiedad *
                </label>
                <input
                  type="text"
                  required
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  placeholder="Ej: Residencia Contemporánea en El Manzanar"
                  className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-4 py-2.5 text-sm text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
                />
              </div>

              {/* Grid Tipo, Estado, Moneda, Precio */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Tipo
                  </label>
                  <select
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    <option value="venta">Casa / Residencia</option>
                    <option value="lote">Lote / Terreno</option>
                    <option value="desarrollo">Desarrollo Exclusivo</option>
                    <option value="chacra">Chacra / Campo</option>
                    <option value="alquiler">Locación</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Estado
                  </label>
                  <select
                    value={form.estado}
                    onChange={(e) => setForm({ ...form, estado: e.target.value })}
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="reservado">Reservado</option>
                    <option value="vendido">Vendido</option>
                    <option value="en_construccion">En Desarrollo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Moneda (interno)
                  </label>
                  <select
                    value={form.moneda}
                    onChange={(e) => setForm({ ...form, moneda: e.target.value })}
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    <option value="USD">USD</option>
                    <option value="ARS">ARS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Precio (solo interno)
                  </label>
                  <input
                    type="number"
                    value={form.precio}
                    onChange={(e) => setForm({ ...form, precio: e.target.value })}
                    placeholder="No visible en la web"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              </div>

              {/* Superficie, Ciudad, Barrio */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Superficie m²
                  </label>
                  <input
                    type="number"
                    value={form.superficie_m2}
                    onChange={(e) =>
                      setForm({ ...form, superficie_m2: e.target.value })
                    }
                    placeholder="Ej: 450"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Ciudad (Río Negro)
                  </label>
                  <select
                    value={form.ciudad}
                    onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    <option value="Cipolletti">Cipolletti</option>
                    <option value="San Carlos de Bariloche">
                      San Carlos de Bariloche
                    </option>
                    <option value="General Roca">General Roca</option>
                    <option value="Catriel">Catriel</option>
                    <option value="Viedma">Viedma</option>
                    <option value="Las Grutas">Las Grutas</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Barrio / Sector
                  </label>
                  <input
                    type="text"
                    value={form.barrio}
                    onChange={(e) => setForm({ ...form, barrio: e.target.value })}
                    placeholder="Ej: El Manzanar"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              </div>

              {/* Ambientes, Dormitorios, Baños */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Ambientes
                  </label>
                  <input
                    type="text"
                    name="ambientes"
                    value={form.ambientes}
                    onChange={(e) =>
                      setForm({ ...form, ambientes: e.target.value })
                    }
                    placeholder="Ej: 5 ambientes"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Dormitorios
                  </label>
                  <input
                    type="number"
                    name="dormitorios"
                    min={0}
                    max={50}
                    value={form.dormitorios}
                    onChange={(e) =>
                      setForm({ ...form, dormitorios: e.target.value })
                    }
                    placeholder="Ej: 3"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Baños
                  </label>
                  <input
                    type="number"
                    name="banos"
                    min={0}
                    max={50}
                    value={form.banos}
                    onChange={(e) =>
                      setForm({ ...form, banos: e.target.value })
                    }
                    placeholder="Ej: 2"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              </div>

              {/* Atributos & Características */}
              <div className="space-y-2.5">
                <label className="block text-[10px] uppercase tracking-wider text-[#5E584F]">
                  Atributos &amp; Prestaciones ({form.caracteristicas.length})
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="nueva_caracteristica"
                    value={nuevaCaract}
                    onChange={(e) => setNuevaCaract(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        agregarCaracteristica(nuevaCaract);
                        setNuevaCaract("");
                      }
                    }}
                    placeholder="Ej: Piscina climatizada, Quincho, Seguridad 24 hs..."
                    className="flex-1 rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2 text-xs text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      agregarCaracteristica(nuevaCaract);
                      setNuevaCaract("");
                    }}
                    className="rounded-xl border border-[#9A783C]/45 bg-[#9A783C]/[0.12] px-3.5 py-2 text-xs font-medium text-[#9A783C] hover:bg-dorado/25 transition-colors"
                  >
                    + Agregar
                  </button>
                </div>

                {/* Sugerencias rápidas */}
                <div className="flex flex-wrap gap-1.5">
                  {CARACTERISTICAS_SUGERIDAS.filter(
                    (c) => !form.caracteristicas.includes(c),
                  ).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => agregarCaracteristica(c)}
                      className="rounded-full border border-[#161513]/[0.12] bg-[#F7F4EE] px-2.5 py-1 text-[10px] text-[#4E4A43] hover:border-[#9A783C]/45 hover:text-[#9A783C] transition-colors"
                    >
                      + {c}
                    </button>
                  ))}
                </div>

                {/* Chips activos */}
                {form.caracteristicas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {form.caracteristicas.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#9A783C]/40 bg-[#9A783C]/[0.12] px-3 py-1 text-[11px] text-[#9A783C]"
                      >
                        <span>✦ {c}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              caracteristicas: prev.caracteristicas.filter(
                                (item) => item !== c,
                              ),
                            }))
                          }
                          aria-label={`Quitar ${c}`}
                          className="hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Gestor de Galería Fotográfica */}
              <div className="space-y-3 rounded-2xl border border-[#161513]/[0.12] bg-[#EFEAE0]/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[10px] uppercase tracking-wider text-[#4E4A43] font-semibold">
                    Galería Fotográfica ({form.imagenes.length}) · La 1ª es portada
                  </label>
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#9A783C]/45 bg-[#9A783C]/[0.12] px-3 py-1.5 text-[11px] font-medium text-[#9A783C] cursor-pointer hover:bg-dorado/25 transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{subiendoFoto ? "Procesando..." : "Subir fotos"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleSubirFotos(e.target.files)}
                    />
                  </label>
                </div>

                {/* Fotos actuales con reordenamiento y portada */}
                {form.imagenes.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {form.imagenes.map((url, idx) => (
                      <div
                        key={`${url.slice(0, 40)}-${idx}`}
                        className={`relative aspect-video rounded-xl overflow-hidden border ${
                          idx === 0
                            ? "border-[#9A783C] ring-1 ring-dorado/50"
                            : "border-[#161513]/15"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Foto ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 rounded-md bg-dorado px-1.5 py-0.5 text-[9px] font-bold uppercase text-tierra">
                            Portada
                          </span>
                        )}
                        <div className="absolute bottom-1 right-1 flex items-center gap-1">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => moverFoto(idx, -1)}
                              title="Mover a la izquierda"
                              className="rounded-md bg-[#161513]/50 p-1 text-[#161513] hover:text-[#9A783C]"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                          )}
                          {idx < form.imagenes.length - 1 && (
                            <button
                              type="button"
                              onClick={() => moverFoto(idx, 1)}
                              title="Mover a la derecha"
                              className="rounded-md bg-[#161513]/50 p-1 text-[#161513] hover:text-[#9A783C]"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          )}
                          {form.imagenes.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  imagenes: prev.imagenes.filter(
                                    (_, i) => i !== idx,
                                  ),
                                }))
                              }
                              title="Quitar foto"
                              className="rounded-md bg-red-600 p-1 text-red-700 hover:text-white"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pegar URL externa */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={nuevaUrlFoto}
                    onChange={(e) => setNuevaUrlFoto(e.target.value)}
                    placeholder="O pegar URL externa (https://...)"
                    className="flex-1 rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] px-3 py-1.5 text-[11px] text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const u = nuevaUrlFoto.trim();
                      if (!u) return;
                      setForm((prev) => ({
                        ...prev,
                        imagenes: [...prev.imagenes, u],
                      }));
                      setNuevaUrlFoto("");
                    }}
                    className="rounded-xl border border-[#161513]/[0.12] px-3 py-1.5 text-[11px] text-[#4E4A43] hover:border-[#9A783C] hover:text-[#9A783C] transition-colors"
                  >
                    + URL
                  </button>
                </div>

                {/* Banco editorial predefinido */}
                <div>
                  <span className="block text-[9.5px] uppercase tracking-wider text-[#5E584F] mb-1.5">
                    Agregar desde banco editorial
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {IMAGENES_DISPONIBLES.map((img) => {
                      const isSelected = form.imagenes.includes(img.url);
                      return (
                        <button
                          key={img.url}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              imagenes: isSelected
                                ? prev.imagenes.length > 1
                                  ? prev.imagenes.filter((u) => u !== img.url)
                                  : prev.imagenes
                                : [...prev.imagenes, img.url],
                            }))
                          }
                          className={`relative aspect-video rounded-xl overflow-hidden border-2 transition-all ${
                            isSelected
                              ? "border-[#9A783C] ring-1 ring-dorado/40"
                              : "border-[#161513]/[0.12] opacity-60 hover:opacity-100"
                          }`}
                        >
                          <Image
                            src={img.url}
                            alt={img.label}
                            fill
                            className="object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Video / Tour 360°, Mapa de Entorno & Sello de Exclusividad */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Sello de exclusividad
                  </label>
                  <select
                    name="etiqueta_exclusiva"
                    value={form.etiqueta_exclusiva}
                    onChange={(e) =>
                      setForm({ ...form, etiqueta_exclusiva: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] focus:border-[#9A783C] focus:outline-none"
                  >
                    <option value="">Sin sello especial</option>
                    <option value="Exclusiva ALTUM">Exclusiva ALTUM</option>
                    <option value="Off-Market">Off-Market</option>
                    <option value="Escritura Inmediata">Escritura Inmediata</option>
                    <option value="Estreno">Estreno</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Video / Tour 360° (URL)
                  </label>
                  <input
                    type="url"
                    name="video_url"
                    value={form.video_url}
                    onChange={(e) =>
                      setForm({ ...form, video_url: e.target.value })
                    }
                    placeholder="YouTube, Vimeo o Matterport"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] placeholder:text-[#5E584F]/60 focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                    Mapa de entorno (URL)
                  </label>
                  <input
                    type="url"
                    name="maps_url"
                    value={form.maps_url}
                    onChange={(e) =>
                      setForm({ ...form, maps_url: e.target.value })
                    }
                    placeholder="Google Maps (zona/barrio)"
                    className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3 py-2.5 text-xs text-[#161513] placeholder:text-[#5E584F]/60 focus:border-[#9A783C] focus:outline-none"
                  />
                </div>
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#5E584F] mb-1">
                  Descripción
                </label>
                <textarea
                  rows={3}
                  value={form.descripcion}
                  onChange={(e) =>
                    setForm({ ...form, descripcion: e.target.value })
                  }
                  placeholder="Detalles sobre escrituración, orientación, entorno en Río Negro, servicios y comodidades..."
                  className="w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] p-3 text-xs text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/35 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                >
                  {formError}
                </p>
              )}

              {/* Checkboxes: Destacado & Publicado */}
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#161513]">
                  <input
                    type="checkbox"
                    checked={form.destacado}
                    onChange={(e) =>
                      setForm({ ...form, destacado: e.target.checked })
                    }
                    className="accent-dorado w-4 h-4 rounded"
                  />
                  <span>Destacar en Portada (Home)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#161513]">
                  <input
                    type="checkbox"
                    checked={form.publicado}
                    onChange={(e) =>
                      setForm({ ...form, publicado: e.target.checked })
                    }
                    className="accent-dorado w-4 h-4 rounded"
                  />
                  <span>Publicar en la web inmediatamente</span>
                </label>
              </div>

              {/* Botones de acción */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#161513]/[0.12]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-xs text-[#4E4A43] hover:text-[#161513]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="rounded-xl bg-dorado px-6 py-2.5 text-xs font-semibold text-tierra hover:bg-[#9A783C] transition-all disabled:opacity-50"
                >
                  {guardando
                    ? "Guardando..."
                    : editingId
                    ? "Actualizar Propiedad"
                    : "Publicar Propiedad"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(confirmDelete)}
        title="Eliminar propiedad"
        description={
          confirmDelete
            ? `¿Confirmás la eliminación permanente de "${confirmDelete.titulo}"? Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Sí, eliminar"
        onConfirm={ejecutarEliminar}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}

export default function AdminPropiedadesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-[#5E584F] text-sm">
          Cargando catálogo...
        </div>
      }
    >
      <AdminPropiedadesContent />
    </Suspense>
  );
}
