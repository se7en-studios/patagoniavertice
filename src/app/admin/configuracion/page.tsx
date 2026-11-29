"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Palette,
  LayoutTemplate,
  Layers,
  User,
  Briefcase,
  HelpCircle,
  Save,
  Check,
  AlertTriangle,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Monitor,
  Smartphone,
  ExternalLink,
  History,
  Home,
} from "lucide-react";
import {
  SiteConfig,
  DEFAULT_SITE_CONFIG,
  THEME_PRESETS,
  mergeSiteConfig,
  ServicioConfig,
  ZonaConfig,
  FaqLandingItem,
  ThemeConfig,
} from "@/lib/site-config-types";
import AdminImageField from "@/components/admin/AdminImageField";
import { AdminConfirmModal } from "@/components/admin/AdminUI";
import CmsBackupCard from "@/components/admin/CmsBackupCard";

type TabId =
  | "estetica"
  | "portada"
  | "secciones"
  | "perfil"
  | "servicios"
  | "faq";

interface VersionEntry {
  id: string;
  savedAt: string;
  summary: string;
  snapshot: SiteConfig;
}

const STORAGE_KEY = "altum_site_config_v2";
const HISTORY_KEY = "altum_site_config_history_v1";

/** Contraste WCAG 2.1 entre dos colores HEX (#RRGGBB). */
function contrastRatio(hexA: string, hexB: string): number {
  const lum = (hex: string) => {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return 0;
    const rgb = [0, 2, 4].map((i) => {
      const c = parseInt(clean.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const l1 = lum(hexA);
  const l2 = lum(hexB);
  const [bright, dark] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

const INPUT =
  "w-full rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-3.5 py-2.5 text-xs text-[#161513] placeholder:text-[#5E584F]/60 focus:border-[#9A783C] focus:outline-none transition-colors";
const LABEL =
  "block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#5E584F] mb-1.5";
const CARD =
  "rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-6 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)]";

export default function AdminConfiguracionPage() {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<TabId>("estetica");
  const [mensaje, setMensaje] = useState<{
    tipo: "ok" | "warn" | "error";
    texto: string;
  } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop",
  );
  const [history, setHistory] = useState<VersionEntry[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/admin/config");
        const data = await res.json();
        if (res.ok && data.success && data.data) {
          setConfig(mergeSiteConfig(data.data));
        } else {
          const local = window.localStorage.getItem(STORAGE_KEY);
          if (local) setConfig(mergeSiteConfig(JSON.parse(local)));
        }
      } catch {
        const local = window.localStorage.getItem(STORAGE_KEY);
        if (local) setConfig(mergeSiteConfig(JSON.parse(local)));
      } finally {
        try {
          const histRaw = window.localStorage.getItem(HISTORY_KEY);
          if (histRaw) setHistory(JSON.parse(histRaw));
        } catch {
          /* ignore */
        }
        setLoading(false);
      }
    };
    load();
  }, []);

  // Sincronizar cambios de estética en vivo con el iframe de vista previa
  useEffect(() => {
    if (!showPreview || !iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(
      { type: "altum:theme-preview", theme: config.theme },
      window.location.origin,
    );
  }, [config.theme, showPreview]);

  const updateConfig = (updater: (prev: SiteConfig) => SiteConfig) => {
    setConfig((prev) => updater(prev));
    setDirty(true);
  };

  const pushHistory = (snapshot: SiteConfig, summary: string) => {
    const entry: VersionEntry = {
      id: `v-${Date.now()}`,
      savedAt: new Date().toLocaleString("es-AR"),
      summary,
      snapshot,
    };
    const next = [entry, ...history].slice(0, 5);
    setHistory(next);
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const handleGuardar = async () => {
    setSaving(true);
    setMensaje(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      /* ignore */
    }

    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        pushHistory(
          config,
          `Tema ${config.theme.preset} · ${config.secciones.filter((s) => s.visible).length} secciones`,
        );
        setDirty(false);
        setMensaje({
          tipo: "ok",
          texto: "Cambios publicados en vivo. La landing ya refleja tu actualización.",
        });
        iframeRef.current?.contentWindow?.location.reload();
      } else {
        pushHistory(config, "Guardado local (sin Firestore)");
        setDirty(false);
        setMensaje({
          tipo: "warn",
          texto: `${data.error || "Firestore no configurado"} — Guardado localmente en este navegador.`,
        });
      }
    } catch {
      setMensaje({
        tipo: "error",
        texto: "Error de conexión al publicar la configuración.",
      });
    } finally {
      setSaving(false);
      setTimeout(() => setMensaje(null), 6000);
    }
  };

  const contrasteTexto = useMemo(
    () => contrastRatio(config.theme.inkPrimary, config.theme.bgPrimary),
    [config.theme.inkPrimary, config.theme.bgPrimary],
  );

  const TABS: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "estetica", label: "Estética & Colores", icon: Palette },
    { id: "portada", label: "Portada & Fotos", icon: LayoutTemplate },
    { id: "secciones", label: "Secciones & Orden", icon: Layers },
    { id: "perfil", label: "Perfil, Marca & Redes", icon: User },
    { id: "servicios", label: "Servicios & Locaciones", icon: Briefcase },
    { id: "faq", label: "FAQ & Historial", icon: HelpCircle },
  ];

  const moveSeccion = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= config.secciones.length) return;
    updateConfig((prev) => {
      const next = [...prev.secciones];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, secciones: next };
    });
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-sm text-[#5E584F]">
        Cargando Estudio de Diseño &amp; CMS...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#9A783C]">
            CMS Total &amp; Estudio Visual
          </span>
          <h1 className="font-display text-3xl lg:text-4xl font-medium text-[#161513] mt-1">
            Editor Completo de la Landing
          </h1>
          <p className="text-sm text-[#5E584F] mt-1">
            Modificá colores, estética, fotos, textos, locaciones, servicios y el orden de secciones sin tocar código.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/propiedades"
            className="inline-flex items-center gap-2 rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] px-3.5 py-2.5 text-xs font-medium text-[#4E4A43] hover:border-[#9A783C] hover:text-[#161513] transition-colors"
          >
            <Home className="h-3.5 w-3.5 text-[#9A783C]" />
            <span>Propiedades</span>
          </Link>

          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
              showPreview
                ? "border-[#161513] bg-[#161513] text-[#F7F4EE]"
                : "border-[#161513]/[0.12] bg-[#FCFBF8] text-[#4E4A43] hover:border-[#9A783C]"
            }`}
          >
            {showPreview ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5 text-[#9A783C]" />
            )}
            <span>{showPreview ? "Ocultar vista previa" : "Vista previa en vivo"}</span>
          </button>

          <button
            type="button"
            onClick={handleGuardar}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#161513] px-5 py-2.5 text-xs font-semibold text-[#F7F4EE] hover:bg-[#9A783C] transition-colors disabled:opacity-50 shadow-sm"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {saving
                ? "Publicando..."
                : dirty
                  ? "Publicar cambios *"
                  : "Publicar cambios"}
            </span>
          </button>
        </div>
      </div>

      {mensaje && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-xs font-medium ${
            mensaje.tipo === "ok"
              ? "border-emerald-500/40 bg-emerald-50 text-emerald-900"
              : mensaje.tipo === "warn"
                ? "border-amber-500/40 bg-amber-50 text-amber-900"
                : "border-red-500/40 bg-red-50 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {mensaje.tipo === "ok" ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <span>{mensaje.texto}</span>
          </div>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 underline shrink-0"
          >
            Ver web <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Secciones del Editor de Landing"
        className="flex flex-wrap gap-2 rounded-2xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-2"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium transition-all ${
                active
                  ? "bg-[#161513] text-[#F7F4EE] shadow-sm"
                  : "text-[#4E4A43] hover:bg-[#EFEAE0] hover:text-[#161513]"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 ${active ? "text-[#DFC27D]" : "text-[#9A783C]"}`}
              />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main layout: Editor + optional Live Split-Screen Preview */}
      <div
        className={`grid gap-6 items-start ${
          showPreview ? "grid-cols-1 xl:grid-cols-12" : "grid-cols-1"
        }`}
      >
        <div className={showPreview ? "xl:col-span-7 space-y-6" : "space-y-6"}>
          {/* ── TAB 1: ESTÉTICA & COLORES ── */}
          {tab === "estetica" && (
            <section className={`${CARD} space-y-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#161513]/[0.08] pb-4">
                <div>
                  <h2 className="font-display text-2xl text-[#161513]">
                    Paleta, Presets &amp; Estética Visual
                  </h2>
                  <p className="text-xs text-[#5E584F] mt-0.5">
                    Elegí un preset curado o ajustá cada color a mano. Se aplica en toda la web sin parpadeo.
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${
                    contrasteTexto >= 4.5
                      ? "border-emerald-500/35 bg-emerald-50 text-emerald-800"
                      : "border-amber-500/40 bg-amber-50 text-amber-900"
                  }`}
                >
                  Contraste AA: {contrasteTexto.toFixed(1)}:1{" "}
                  {contrasteTexto >= 4.5 ? "✓" : "⚠ Bajo"}
                </span>
              </div>

              {/* 4 Presets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  Object.entries(THEME_PRESETS) as [
                    Exclude<ThemeConfig["preset"], "custom">,
                    (typeof THEME_PRESETS)["caliza-bronce"],
                  ][]
                ).map(([key, preset]) => {
                  const active = config.theme.preset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            preset: key,
                            ...preset.colors,
                          },
                        }))
                      }
                      className={`text-left rounded-2xl border p-4 transition-all ${
                        active
                          ? "border-[#9A783C] bg-[#EFEAE0]/70 ring-1 ring-[#9A783C]/40"
                          : "border-[#161513]/[0.1] bg-[#F7F4EE]/60 hover:border-[#9A783C]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-display text-lg font-medium text-[#161513]">
                          {preset.label}
                        </span>
                        <div className="flex items-center gap-1">
                          {[
                            preset.colors.bgPrimary,
                            preset.colors.bgSecondary,
                            preset.colors.inkPrimary,
                            preset.colors.accent,
                          ].map((hex) => (
                            <span
                              key={hex}
                              className="h-4 w-4 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] text-[#5E584F]">
                        {preset.descripcion}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Color pickers personalizados */}
              <div>
                <p className={LABEL}>Colores personalizados (HEX)</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(
                    [
                      ["bgPrimary", "Fondo principal"],
                      ["bgSecondary", "Fondo secundario"],
                      ["surfaceCard", "Tarjetas / Paneles"],
                      ["inkPrimary", "Texto principal"],
                      ["inkSecondary", "Texto secundario"],
                      ["accent", "Color de acento"],
                    ] as const
                  ).map(([field, label]) => (
                    <label
                      key={field}
                      className="flex items-center gap-2.5 rounded-xl border border-[#161513]/[0.1] bg-[#F7F4EE] p-2.5 cursor-pointer"
                    >
                      <input
                        type="color"
                        value={config.theme[field]}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              preset: "custom",
                              [field]: e.target.value.toUpperCase(),
                            },
                          }))
                        }
                        className="h-8 w-8 rounded-lg border-0 bg-transparent cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="block text-[10px] font-medium text-[#161513] truncate">
                          {label}
                        </span>
                        <span className="font-mono text-[10px] text-[#5E584F]">
                          {config.theme[field]}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Controles estéticos */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#161513]/[0.08]">
                <div>
                  <label className={LABEL}>Estilo de bordes</label>
                  <select
                    value={config.theme.borderRadius}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          borderRadius: e.target
                            .value as ThemeConfig["borderRadius"],
                        },
                      }))
                    }
                    className={INPUT}
                  >
                    <option value="editorial">Editorial suave (recomendado)</option>
                    <option value="arquitectonico">Arquitectónico recto</option>
                    <option value="organico">Orgánico amplio</option>
                  </select>
                </div>

                <div>
                  <label className={LABEL}>Tipografía de títulos</label>
                  <select
                    value={config.theme.fontStyle}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          fontStyle: e.target.value as ThemeConfig["fontStyle"],
                        },
                      }))
                    }
                    className={INPUT}
                  >
                    <option value="clasica">
                      Clásica Serif (Cormorant Garamond)
                    </option>
                    <option value="contemporanea">
                      Contemporánea Sans (Manrope)
                    </option>
                  </select>
                </div>

                <div>
                  <label className={LABEL}>Animaciones</label>
                  <select
                    value={config.theme.motionLevel}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          motionLevel: e.target
                            .value as ThemeConfig["motionLevel"],
                        },
                      }))
                    }
                    className={INPUT}
                  >
                    <option value="elegante">Elegantes (completo)</option>
                    <option value="sutil">Sutiles</option>
                    <option value="ninguna">Desactivadas (estático)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-xs text-[#161513] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.theme.mostrarCortina}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          mostrarCortina: e.target.checked,
                        },
                      }))
                    }
                    className="accent-[#9A783C] h-4 w-4"
                  />
                  <span>Mostrar cortina arquitectónica de bienvenida</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-[#161513] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.theme.mostrarGrano}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          mostrarGrano: e.target.checked,
                        },
                      }))
                    }
                    className="accent-[#9A783C] h-4 w-4"
                  />
                  <span>Textura editorial sutil de papel</span>
                </label>
              </div>
            </section>
          )}

          {/* ── TAB 2: PORTADA & FOTOS HERO ── */}
          {tab === "portada" && (
            <section className={`${CARD} space-y-6`}>
              <div className="border-b border-[#161513]/[0.08] pb-4">
                <h2 className="font-display text-2xl text-[#161513]">
                  Portada Principal (Hero) &amp; Estadísticas
                </h2>
                <p className="text-xs text-[#5E584F] mt-0.5">
                  Editá los titulares, subtítulos, botones y las fotografías que rotan en la portada.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL}>Etiqueta superior (Eyebrow)</label>
                  <input
                    type="text"
                    value={config.hero.eyebrow}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, eyebrow: e.target.value },
                      }))
                    }
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className={LABEL}>Botón secundario (Entrevista)</label>
                  <input
                    type="text"
                    value={config.hero.ctaSecundario}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, ctaSecundario: e.target.value },
                      }))
                    }
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className={LABEL}>Título principal</label>
                  <input
                    type="text"
                    value={config.hero.tituloPrincipal}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, tituloPrincipal: e.target.value },
                      }))
                    }
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className={LABEL}>Título en cursiva (acento)</label>
                  <input
                    type="text"
                    value={config.hero.tituloCursiva}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, tituloCursiva: e.target.value },
                      }))
                    }
                    className={INPUT}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL}>Subtítulo descriptivo</label>
                <textarea
                  rows={2}
                  value={config.hero.subtitulo}
                  onChange={(e) =>
                    updateConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, subtitulo: e.target.value },
                    }))
                  }
                  className={INPUT}
                />
              </div>

              {/* Fotos del carrusel del Hero */}
              <div className="space-y-4 pt-3 border-t border-[#161513]/[0.08]">
                <div className="flex items-center justify-between">
                  <p className={LABEL}>
                    Fotografías del carrusel de portada ({(config.hero.slides || []).length})
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      updateConfig((prev) => ({
                        ...prev,
                        hero: {
                          ...prev.hero,
                          slides: [
                            ...(prev.hero.slides || []),
                            {
                              id: `slide-${Date.now()}`,
                              title: "Nueva Plaza en Río Negro",
                              subtitle: "Propiedades seleccionadas",
                              region: "Provincia de Río Negro",
                              image: "/luxury/cipolletti-villa.jpg",
                              href: "/proyectos",
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-[#9A783C]/45 bg-[#9A783C]/10 px-3 py-1.5 text-[11px] font-medium text-[#9A783C]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Agregar foto
                  </button>
                </div>

                <div className="space-y-4">
                  {(config.hero.slides || []).map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="rounded-2xl border border-[#161513]/[0.1] bg-[#F7F4EE]/50 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A783C]">
                          Slide #{idx + 1}
                        </span>
                        {(config.hero.slides || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig((prev) => ({
                                ...prev,
                                hero: {
                                  ...prev.hero,
                                  slides: (prev.hero.slides || []).filter(
                                    (s) => s.id !== slide.id,
                                  ),
                                },
                              }))
                            }
                            className="text-xs text-red-700 hover:underline inline-flex items-center gap-1"
                          >
                            <Trash2 className="h-3 w-3" /> Quitar
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          value={slide.title}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              hero: {
                                ...prev.hero,
                                slides: (prev.hero.slides || []).map((s) =>
                                  s.id === slide.id
                                    ? { ...s, title: e.target.value }
                                    : s,
                                ),
                              },
                            }))
                          }
                          placeholder="Título (ej: San Carlos de Bariloche)"
                          className={INPUT}
                        />
                        <input
                          type="text"
                          value={slide.subtitle}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              hero: {
                                ...prev.hero,
                                slides: (prev.hero.slides || []).map((s) =>
                                  s.id === slide.id
                                    ? { ...s, subtitle: e.target.value }
                                    : s,
                                ),
                              },
                            }))
                          }
                          placeholder="Subtítulo"
                          className={INPUT}
                        />
                        <input
                          type="text"
                          value={slide.region}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              hero: {
                                ...prev.hero,
                                slides: (prev.hero.slides || []).map((s) =>
                                  s.id === slide.id
                                    ? { ...s, region: e.target.value }
                                    : s,
                                ),
                              },
                            }))
                          }
                          placeholder="Región (ej: Cordillera · Río Negro)"
                          className={INPUT}
                        />
                      </div>
                      <AdminImageField
                        label={`Fotografía Slide #${idx + 1}`}
                        value={slide.image}
                        defaultValue="/luxury/bariloche-estate.jpg"
                        onChange={(url) =>
                          updateConfig((prev) => ({
                            ...prev,
                            hero: {
                              ...prev.hero,
                              slides: (prev.hero.slides || []).map((s) =>
                                s.id === slide.id ? { ...s, image: url } : s,
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Estadísticas del Manifiesto */}
              <div className="space-y-3 pt-3 border-t border-[#161513]/[0.08]">
                <p className={LABEL}>Métricas de Propuesta de Valor</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {config.statsManifiesto.map((st) => (
                    <div
                      key={st.id}
                      className="rounded-2xl border border-[#161513]/[0.09] bg-[#F7F4EE]/60 p-3 space-y-2"
                    >
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={st.valor}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              statsManifiesto: prev.statsManifiesto.map((x) =>
                                x.id === st.id
                                  ? { ...x, valor: e.target.value }
                                  : x,
                              ),
                            }))
                          }
                          placeholder="Ej: 48 hs"
                          className={INPUT}
                        />
                        <input
                          type="text"
                          value={st.etiqueta}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              statsManifiesto: prev.statsManifiesto.map((x) =>
                                x.id === st.id
                                  ? { ...x, etiqueta: e.target.value }
                                  : x,
                              ),
                            }))
                          }
                          placeholder="Etiqueta"
                          className={INPUT}
                        />
                      </div>
                      <input
                        type="text"
                        value={st.detalle}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            statsManifiesto: prev.statsManifiesto.map((x) =>
                              x.id === st.id
                                ? { ...x, detalle: e.target.value }
                                : x,
                            ),
                          }))
                        }
                        placeholder="Detalle breve"
                        className={INPUT}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ── TAB 3: SECCIONES & ORDEN ── */}
          {tab === "secciones" && (
            <section className={`${CARD} space-y-5`}>
              <div className="border-b border-[#161513]/[0.08] pb-4">
                <h2 className="font-display text-2xl text-[#161513]">
                  Estructura, Visibilidad &amp; Orden de la Landing
                </h2>
                <p className="text-xs text-[#5E584F] mt-0.5">
                  Prendé o apagá cualquier bloque y movelo arriba o abajo según tus objetivos comerciales del mes.
                </p>
              </div>

              <ul className="space-y-2.5">
                {config.secciones.map((sec, idx) => (
                  <li
                    key={sec.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                      sec.visible
                        ? "border-[#161513]/[0.1] bg-[#F7F4EE]/70"
                        : "border-[#161513]/[0.06] bg-[#EFEAE0]/40 opacity-65"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-[#9A783C] w-6">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-[#161513]">
                          {sec.label}
                        </p>
                        <p className="text-[11px] text-[#5E584F]">
                          {sec.visible ? "Visible en la landing" : "Oculta"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSeccion(idx, -1)}
                        aria-label={`Subir ${sec.label}`}
                        className="rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] p-2 text-[#4E4A43] hover:border-[#9A783C] hover:text-[#161513] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === config.secciones.length - 1}
                        onClick={() => moveSeccion(idx, 1)}
                        aria-label={`Bajar ${sec.label}`}
                        className="rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] p-2 text-[#4E4A43] hover:border-[#9A783C] hover:text-[#161513] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={sec.visible}
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            secciones: prev.secciones.map((s) =>
                              s.id === sec.id
                                ? { ...s, visible: !s.visible }
                                : s,
                            ),
                          }))
                        }
                        className={`ml-1 rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                          sec.visible
                            ? "bg-[#161513] text-[#F7F4EE]"
                            : "border border-[#161513]/20 bg-[#FCFBF8] text-[#5E584F]"
                        }`}
                      >
                        {sec.visible ? "Visible" : "Oculta"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ── TAB 4: PERFIL, MARCA & REDES ── */}
          {tab === "perfil" && (
            <section className={`${CARD} space-y-5`}>
              <div className="border-b border-[#161513]/[0.08] pb-4">
                <h2 className="font-display text-2xl text-[#161513]">
                  Perfil Titular, Marca, Contacto &amp; Redes
                </h2>
                <p className="text-xs text-[#5E584F] mt-0.5">
                  Actualizá tu foto, logo, biografía, matrícula, WhatsApp, horarios y redes sociales.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AdminImageField
                  label="Retrato de Estela"
                  value={config.perfil.foto}
                  defaultValue="/estela-avatar.jpg"
                  aspect="square"
                  onChange={(url) =>
                    updateConfig((prev) => ({
                      ...prev,
                      perfil: { ...prev.perfil, foto: url },
                    }))
                  }
                />
                <AdminImageField
                  label="Logo de Marca ALTUM SCI"
                  value={config.perfil.logoUrl || "/logo-altum-crop.png"}
                  defaultValue="/logo-altum-crop.png"
                  aspect="square"
                  onChange={(url) =>
                    updateConfig((prev) => ({
                      ...prev,
                      perfil: { ...prev.perfil, logoUrl: url },
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    ["nombre", "Nombre completo"],
                    ["titulo", "Título profesional"],
                    ["matricula", "Matrícula oficial"],
                    ["colegio", "Colegio profesional"],
                    ["telefono", "Teléfono visible"],
                    ["whatsapp", "Número WhatsApp (solo dígitos)"],
                    ["email", "Email de contacto"],
                    ["direccionOficina", "Dirección / Oficina"],
                    ["horarioAtencion", "Horario de atención"],
                    ["cobertura", "Cobertura geográfica"],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className={LABEL}>{label}</label>
                    <input
                      type="text"
                      value={String(config.perfil[field] ?? "")}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          perfil: { ...prev.perfil, [field]: e.target.value },
                        }))
                      }
                      className={INPUT}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className={LABEL}>Biografía profesional</label>
                <textarea
                  rows={3}
                  value={config.perfil.bio}
                  onChange={(e) =>
                    updateConfig((prev) => ({
                      ...prev,
                      perfil: { ...prev.perfil, bio: e.target.value },
                    }))
                  }
                  className={INPUT}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#161513]/[0.08]">
                {(
                  [
                    ["instagram", "Instagram URL"],
                    ["linkedin", "LinkedIn URL"],
                    ["facebook", "Facebook URL"],
                  ] as const
                ).map(([red, label]) => (
                  <div key={red}>
                    <label className={LABEL}>{label}</label>
                    <input
                      type="url"
                      value={config.perfil.redes?.[red] || ""}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          perfil: {
                            ...prev.perfil,
                            redes: {
                              ...prev.perfil.redes,
                              [red]: e.target.value,
                            },
                          },
                        }))
                      }
                      placeholder="https://..."
                      className={INPUT}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── TAB 5: SERVICIOS & LOCACIONES ── */}
          {tab === "servicios" && (
            <div className="space-y-6">
              {/* Locaciones / Zonas */}
              <section className={`${CARD} space-y-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#161513]/[0.08] pb-4">
                  <div>
                    <h2 className="font-display text-2xl text-[#161513]">
                      Locaciones &amp; Plazas de Río Negro ({config.zonas.length})
                    </h2>
                    <p className="text-xs text-[#5E584F] mt-0.5">
                      Editá textos, coordenadas, enlaces y la foto de cada localidad o agregá nuevas plazas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nueva: ZonaConfig = {
                        id: `zona-${Date.now()}`,
                        nombre: "Nueva Localidad",
                        provincia: "Río Negro",
                        destacado: "Alta proyección",
                        descripcion:
                          "Descripción comercial de la plaza en la Provincia de Río Negro.",
                        tipoInversion: "Residencial & Lotes",
                        imagen: "/luxury/cipolletti-villa.jpg",
                        coords: "Provincia de Río Negro",
                        enlace: "/proyectos",
                        activo: true,
                      };
                      updateConfig((prev) => ({
                        ...prev,
                        zonas: [...prev.zonas, nueva],
                      }));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#161513] px-3.5 py-2 text-xs font-medium text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Nueva locación
                  </button>
                </div>

                <div className="space-y-4">
                  {config.zonas.map((z) => (
                    <div
                      key={z.id}
                      className="rounded-2xl border border-[#161513]/[0.1] bg-[#F7F4EE]/50 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#161513] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={z.activo}
                            onChange={(e) =>
                              updateConfig((prev) => ({
                                ...prev,
                                zonas: prev.zonas.map((item) =>
                                  item.id === z.id
                                    ? { ...item, activo: e.target.checked }
                                    : item,
                                ),
                              }))
                            }
                            className="accent-[#9A783C] h-4 w-4"
                          />
                          <span>{z.nombre}</span>
                        </label>
                        {config.zonas.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig((prev) => ({
                                ...prev,
                                zonas: prev.zonas.filter(
                                  (item) => item.id !== z.id,
                                ),
                              }))
                            }
                            className="text-xs text-red-700 hover:underline inline-flex items-center gap-1"
                          >
                            <Trash2 className="h-3 w-3" /> Eliminar
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          value={z.nombre}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              zonas: prev.zonas.map((item) =>
                                item.id === z.id
                                  ? { ...item, nombre: e.target.value }
                                  : item,
                              ),
                            }))
                          }
                          placeholder="Localidad"
                          className={INPUT}
                        />
                        <input
                          type="text"
                          value={z.tipoInversion}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              zonas: prev.zonas.map((item) =>
                                item.id === z.id
                                  ? { ...item, tipoInversion: e.target.value }
                                  : item,
                              ),
                            }))
                          }
                          placeholder="Enfoque (ej: Chacras & Residencial)"
                          className={INPUT}
                        />
                        <input
                          type="text"
                          value={z.coords || ""}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              zonas: prev.zonas.map((item) =>
                                item.id === z.id
                                  ? { ...item, coords: e.target.value }
                                  : item,
                              ),
                            }))
                          }
                          placeholder="Coordenadas"
                          className={INPUT}
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={z.descripcion}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            zonas: prev.zonas.map((item) =>
                              item.id === z.id
                                ? { ...item, descripcion: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className={INPUT}
                      />

                      <AdminImageField
                        label={`Fotografía de ${z.nombre}`}
                        value={z.imagen || "/luxury/cipolletti-villa.jpg"}
                        defaultValue="/luxury/cipolletti-villa.jpg"
                        onChange={(url) =>
                          updateConfig((prev) => ({
                            ...prev,
                            zonas: prev.zonas.map((item) =>
                              item.id === z.id ? { ...item, imagen: url } : item,
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Servicios */}
              <section className={`${CARD} space-y-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#161513]/[0.08] pb-4">
                  <div>
                    <h2 className="font-display text-2xl text-[#161513]">
                      Servicios &amp; Prestaciones ({config.servicios.length})
                    </h2>
                    <p className="text-xs text-[#5E584F] mt-0.5">
                      Activá, desactivá o editá los servicios profesionales de la firma.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nuevo: ServicioConfig = {
                        id: `srv-${Date.now()}`,
                        titulo: "Nuevo Servicio Inmobiliario",
                        descripcion:
                          "Descripción breve del servicio colegiado.",
                        activo: true,
                      };
                      updateConfig((prev) => ({
                        ...prev,
                        servicios: [...prev.servicios, nuevo],
                      }));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#161513] px-3.5 py-2 text-xs font-medium text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Nuevo servicio
                  </button>
                </div>

                <div className="space-y-3">
                  {config.servicios.map((srv) => (
                    <div
                      key={srv.id}
                      className="rounded-2xl border border-[#161513]/[0.1] bg-[#F7F4EE]/50 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#161513] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={srv.activo}
                            onChange={(e) =>
                              updateConfig((prev) => ({
                                ...prev,
                                servicios: prev.servicios.map((item) =>
                                  item.id === srv.id
                                    ? { ...item, activo: e.target.checked }
                                    : item,
                                ),
                              }))
                            }
                            className="accent-[#9A783C] h-4 w-4"
                          />
                          <span>Activo</span>
                        </label>
                        {config.servicios.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig((prev) => ({
                                ...prev,
                                servicios: prev.servicios.filter(
                                  (item) => item.id !== srv.id,
                                ),
                              }))
                            }
                            className="text-xs text-red-700 hover:underline inline-flex items-center gap-1"
                          >
                            <Trash2 className="h-3 w-3" /> Quitar
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={srv.titulo}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            servicios: prev.servicios.map((item) =>
                              item.id === srv.id
                                ? { ...item, titulo: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className={INPUT}
                      />
                      <textarea
                        rows={2}
                        value={srv.descripcion}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            servicios: prev.servicios.map((item) =>
                              item.id === srv.id
                                ? { ...item, descripcion: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className={INPUT}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ── TAB 6: FAQ & HISTORIAL ── */}
          {tab === "faq" && (
            <div className="space-y-6">
              <section className={`${CARD} space-y-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#161513]/[0.08] pb-4">
                  <div>
                    <h2 className="font-display text-2xl text-[#161513]">
                      Preguntas Frecuentes ({config.faqs.length})
                    </h2>
                    <p className="text-xs text-[#5E584F] mt-0.5">
                      Sincronizadas con el acordeón de la landing.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nueva: FaqLandingItem = {
                        id: `faq-${Date.now()}`,
                        categoria: "Consultas",
                        pregunta: "Nueva pregunta frecuente",
                        respuesta: "Respuesta clara y profesional.",
                      };
                      updateConfig((prev) => ({
                        ...prev,
                        faqs: [...prev.faqs, nueva],
                      }));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#161513] px-3.5 py-2 text-xs font-medium text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Nueva pregunta
                  </button>
                </div>

                <div className="space-y-3">
                  {config.faqs.map((faq) => (
                    <div
                      key={faq.id}
                      className="rounded-2xl border border-[#161513]/[0.1] bg-[#F7F4EE]/50 p-4 space-y-2.5"
                    >
                      <div className="flex justify-between gap-2">
                        <input
                          type="text"
                          value={faq.categoria || ""}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              faqs: prev.faqs.map((item) =>
                                item.id === faq.id
                                  ? { ...item, categoria: e.target.value }
                                  : item,
                              ),
                            }))
                          }
                          placeholder="Categoría"
                          className={`${INPUT} max-w-[180px]`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              faqs: prev.faqs.filter((item) => item.id !== faq.id),
                            }))
                          }
                          className="text-xs text-red-700 hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="h-3 w-3" /> Eliminar
                        </button>
                      </div>
                      <input
                        type="text"
                        value={faq.pregunta}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            faqs: prev.faqs.map((item) =>
                              item.id === faq.id
                                ? { ...item, pregunta: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className={INPUT}
                      />
                      <textarea
                        rows={2}
                        value={faq.respuesta}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            faqs: prev.faqs.map((item) =>
                              item.id === faq.id
                                ? { ...item, respuesta: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className={INPUT}
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Historial & Rollback */}
              <section className={`${CARD} space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#161513]/[0.08] pb-4">
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-[#9A783C]" />
                    <h2 className="font-display text-2xl text-[#161513]">
                      Historial de Versiones &amp; Restauración
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800 hover:bg-red-100 transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restaurar diseño original
                  </button>
                </div>

                {history.length === 0 ? (
                  <p className="text-xs text-[#5E584F]">
                    Cada vez que publiques cambios se guardará un punto de restauración aquí (últimas 5 versiones).
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {history.map((h) => (
                      <li
                        key={h.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#161513]/[0.09] bg-[#F7F4EE]/70 px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#161513]">
                            {h.summary}
                          </p>
                          <p className="text-[11px] text-[#5E584F]">
                            {h.savedAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            updateConfig(() => mergeSiteConfig(h.snapshot));
                            setMensaje({
                              tipo: "ok",
                              texto:
                                "Versión cargada en el editor. Pulsá Publicar cambios para aplicarla en vivo.",
                            });
                          }}
                          className="rounded-xl border border-[#9A783C]/45 bg-[#FCFBF8] px-3 py-1.5 text-[11px] font-medium text-[#9A783C] hover:bg-[#9A783C] hover:text-[#FCFBF8] transition-colors"
                        >
                          Restaurar versión
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <CmsBackupCard
                config={config}
                onImportConfig={(cfg) => {
                  updateConfig(() => mergeSiteConfig(cfg));
                  setMensaje({
                    tipo: "ok",
                    texto:
                      "Backup JSON cargado en el editor. Pulsá Publicar cambios para aplicarlo en vivo.",
                  });
                }}
              />
            </div>
          )}
        </div>

        {/* ── LIVE SPLIT-SCREEN PREVIEW ── */}
        {showPreview && (
          <aside className="xl:col-span-5 xl:sticky xl:top-24 rounded-3xl border border-[#161513]/[0.12] bg-[#FCFBF8] p-4 shadow-[0_24px_60px_-28px_rgba(22,21,19,0.2)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A783C]">
                Vista Previa en Vivo
              </span>
              <div className="flex items-center gap-1 rounded-xl bg-[#EFEAE0] p-1">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10.5px] ${
                    previewDevice === "desktop"
                      ? "bg-[#FCFBF8] text-[#161513] font-semibold shadow-sm"
                      : "text-[#5E584F]"
                  }`}
                >
                  <Monitor className="h-3 w-3" /> Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10.5px] ${
                    previewDevice === "mobile"
                      ? "bg-[#FCFBF8] text-[#161513] font-semibold shadow-sm"
                      : "text-[#5E584F]"
                  }`}
                >
                  <Smartphone className="h-3 w-3" /> Móvil
                </button>
              </div>
            </div>

            <div className="flex justify-center overflow-hidden rounded-2xl border border-[#161513]/10 bg-[#EFEAE0] p-2">
              <iframe
                ref={iframeRef}
                src="/?preview=1"
                title="Vista previa en vivo de ALTUM SCI"
                onLoad={() => {
                  iframeRef.current?.contentWindow?.postMessage(
                    { type: "altum:theme-preview", theme: config.theme },
                    window.location.origin,
                  );
                }}
                className={`h-[68vh] rounded-xl bg-white transition-all duration-300 ${
                  previewDevice === "mobile" ? "w-[375px]" : "w-full"
                }`}
              />
            </div>
          </aside>
        )}
      </div>

      <AdminConfirmModal
        open={confirmReset}
        title="Restaurar diseño original ALTUM SCI"
        description="Esto volverá los colores, textos, fotos y orden de secciones a la configuración original de fábrica. Luego podrás pulsar Publicar cambios."
        confirmLabel="Sí, restaurar"
        danger={false}
        onConfirm={() => {
          setConfirmReset(false);
          updateConfig(() => DEFAULT_SITE_CONFIG);
          setMensaje({
            tipo: "ok",
            texto:
              "Diseño original restaurado en el editor. Pulsá Publicar cambios para confirmar.",
          });
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
