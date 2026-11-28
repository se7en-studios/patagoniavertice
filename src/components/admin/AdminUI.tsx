"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckSquare,
  ExternalLink,
  FileText,
  Globe,
  Home,
  Inbox,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";

/** Descarga un archivo CSV con BOM UTF-8 (compatible con Excel en español). */
export function exportCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>,
): void {
  const esc = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? "" : String(v);
    if (/[",\n\r;]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const csv = [
    headers.map(esc).join(","),
    ...rows.map((r) => r.map(esc).join(",")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Comprime una imagen local en el navegador a JPEG optimizado (máx. 1400px, ~120-220 KB). */
export async function compressImageToDataUrl(
  file: File,
  maxWidth = 1400,
  quality = 0.8,
): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", quality);
}

/** Banner de error con botón Reintentar para cualquier módulo del Admin. */
export function AdminErrorBanner({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry?: () => void;
}) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-50 px-4 py-3.5 text-xs text-amber-900"
    >
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 text-[11px] font-medium text-amber-950 hover:bg-amber-500/25 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reintentar
        </button>
      )}
    </div>
  );
}

/** Modal de confirmación propio del Admin (reemplaza window.confirm). */
export function AdminConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Eliminar",
  danger = true,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-[#161513]/45 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#161513]/[0.12] bg-[#FCFBF8] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <h3 className="font-display text-xl text-[#161513]">{title}</h3>
            <p className="font-body text-xs text-[#4E4A43] leading-relaxed">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar"
            className="rounded-lg p-1 text-[#5E584F] hover:text-[#161513] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#161513]/[0.12] bg-[#EFEAE0]/80 px-4 py-2 text-xs font-medium text-[#161513] hover:bg-[#EAE3D6] transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              danger
                ? "bg-red-500/90 text-white hover:bg-red-500"
                : "bg-dorado text-[#060913] hover:bg-champagne"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Command Palette interno del panel /admin (⌘K / Ctrl+K). */
export function AdminCommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  const openPalette = useCallback(() => {
    setOpen(true);
    setActiveIdx(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close();
        else openPalette();
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        close();
      }
    };
    const onEvt = () => openPalette();
    window.addEventListener("keydown", onKey);
    window.addEventListener("altum:admin-command", onEvt);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("altum:admin-command", onEvt);
    };
  }, [open, close, openPalette]);

  const actions = useMemo(() => {
    const go = (href: string) => () => {
      close();
      router.push(href);
    };
    return [
      {
        id: "new-prop",
        label: "Nueva Propiedad / Lote",
        hint: "Abrir editor de catálogo",
        keywords: "nueva propiedad crear lote casa",
        icon: Plus,
        run: go("/admin/propiedades?action=new"),
      },
      {
        id: "dash",
        label: "Dashboard 360°",
        hint: "/admin",
        keywords: "inicio resumen kpis salud",
        icon: LayoutDashboard,
        run: go("/admin"),
      },
      {
        id: "props",
        label: "Propiedades & Lotes",
        hint: "/admin/propiedades",
        keywords: "catalogo propiedades fotos publicar",
        icon: Home,
        run: go("/admin/propiedades"),
      },
      {
        id: "leads",
        label: "Consultas & Pipeline de Leads",
        hint: "/admin/leads",
        keywords: "leads consultas utm agenda tasador sumate",
        icon: Inbox,
        run: go("/admin/leads"),
      },
      {
        id: "clientes",
        label: "Clientes & Cartera CRM",
        hint: "/admin/clientes",
        keywords: "clientes compradores vendedores crm",
        icon: Users,
        run: go("/admin/clientes"),
      },
      {
        id: "calendario",
        label: "Calendario & Visitas",
        hint: "/admin/calendario",
        keywords: "agenda calendario visitas reuniones ics",
        icon: CalendarDays,
        run: go("/admin/calendario"),
      },
      {
        id: "tareas",
        label: "Tareas & Pendientes",
        hint: "/admin/tareas",
        keywords: "tareas pendientes seguimiento",
        icon: CheckSquare,
        run: go("/admin/tareas"),
      },
      {
        id: "analitica",
        label: "Analítica & Embudo Comercial",
        hint: "/admin/analitica",
        keywords: "analitica embudo conversion utm plazas rio negro",
        icon: BarChart3,
        run: go("/admin/analitica"),
      },
      {
        id: "dossier",
        label: "Generador de Dossier Privado PDF",
        hint: "/admin/dossier",
        keywords: "dossier pdf presentacion cliente privado whatsapp",
        icon: FileText,
        run: go("/admin/dossier"),
      },
      {
        id: "config",
        label: "Editor de Landing & Perfil",
        hint: "/admin/configuracion",
        keywords: "configuracion hero faq estela perfil",
        icon: Globe,
        run: go("/admin/configuracion"),
      },
      {
        id: "web",
        label: "Ver Sitio Público",
        hint: "Abrir / en nueva pestaña",
        keywords: "ver sitio landing web publica",
        icon: ExternalLink,
        run: () => {
          close();
          window.open("/", "_blank", "noopener,noreferrer");
        },
      },
    ];
  }, [close, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) =>
      `${a.label} ${a.hint} ${a.keywords}`.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buscador rápido Admin ALTUM"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="fixed inset-0 z-[96] flex items-start justify-center bg-[#161513]/45 px-4 pt-[14vh] backdrop-blur-sm"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#9A783C]/35 bg-[#FCFBF8] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[#161513]/[0.12] px-5 py-4">
          <Search className="h-4 w-4 text-[#9A783C] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIdx((i) =>
                  filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
                );
              } else if (e.key === "Enter" && filtered[activeIdx]) {
                e.preventDefault();
                filtered[activeIdx].run();
              }
            }}
            placeholder="Ir a módulo o acción rápida del Admin..."
            className="w-full bg-transparent text-sm text-[#161513] placeholder:text-[#5E584F]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className="rounded-lg p-1 text-[#5E584F] hover:text-[#161513]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul role="listbox" className="max-h-[55vh] overflow-y-auto p-2.5 space-y-1">
          {filtered.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeIdx;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={item.run}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
                    active ? "bg-[#9A783C]/[0.12] text-[#161513]" : "text-[#4E4A43] hover:bg-[#EFEAE0]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="h-4 w-4 text-[#9A783C] shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.label}</p>
                      <p className="truncate text-[11px] text-[#5E584F]">{item.hint}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#9A783C] shrink-0" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
