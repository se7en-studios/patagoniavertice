"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  DatabaseBackup,
  Download,
  Upload,
} from "lucide-react";
import { SiteConfig, mergeSiteConfig } from "@/lib/site-config-types";

interface CmsBackupCardProps {
  config: SiteConfig;
  onImportConfig: (cfg: SiteConfig) => void;
}

function isValidSiteConfigBackup(data: unknown): data is Partial<SiteConfig> {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const record = data as Record<string, unknown>;
  const isPlainObject = (key: string) =>
    Boolean(record[key]) &&
    typeof record[key] === "object" &&
    !Array.isArray(record[key]);
  return (
    isPlainObject("perfil") && isPlainObject("hero") && isPlainObject("theme")
  );
}

export default function CmsBackupCard({
  config,
  onImportConfig,
}: CmsBackupCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<{
    tipo: "ok" | "error";
    texto: string;
  } | null>(null);

  const handleExport = () => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const filename = `altum-cms-backup-${today}.json`;
      const json = JSON.stringify(config, null, 2);
      const blob = new Blob([json], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatus({
        tipo: "ok",
        texto: `Backup exportado correctamente (${filename}).`,
      });
    } catch {
      setStatus({
        tipo: "error",
        texto: "No se pudo generar el archivo de backup JSON.",
      });
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);

      if (!isValidSiteConfigBackup(parsed)) {
        setStatus({
          tipo: "error",
          texto:
            "Archivo inválido: el JSON debe incluir las secciones perfil, hero y theme.",
        });
        return;
      }

      const merged = mergeSiteConfig(parsed);
      onImportConfig(merged);
      setStatus({
        tipo: "ok",
        texto:
          "Backup restaurado en el editor. Recordá hacer clic en «Publicar cambios» para guardar y aplicar en vivo.",
      });
    } catch {
      setStatus({
        tipo: "error",
        texto:
          "No se pudo leer el archivo. Verificá que sea un JSON válido exportado desde ALTUM SCI.",
      });
    }
  };

  return (
    <section className="rounded-3xl border border-[#161513]/[0.09] bg-[#FCFBF8] p-6 shadow-[0_14px_38px_-28px_rgba(22,21,19,0.16)] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#161513]/[0.09] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <DatabaseBackup className="h-4 w-4 text-[#9A783C]" />
            <h2 className="font-display text-2xl text-[#161513]">
              Backup &amp; Restauración JSON
            </h2>
          </div>
          <p className="text-xs text-[#5E584F]">
            Descargá una copia completa de la configuración actual del CMS o
            restaurá un respaldo previo en segundos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl bg-[#161513] px-4 py-2.5 text-xs font-medium text-[#F7F4EE] hover:bg-[#9A783C] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Descargar Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#161513]/[0.12] bg-[#F7F4EE] px-4 py-2.5 text-xs font-medium text-[#4E4A43] hover:border-[#9A783C] hover:bg-[#EFEAE0] hover:text-[#161513] transition-colors"
          >
            <Upload className="h-3.5 w-3.5 text-[#9A783C]" />
            <span>Restaurar desde Backup JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            aria-label="Seleccionar archivo JSON de backup del CMS"
            className="hidden"
          />
        </div>
      </div>

      {status && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium ${
            status.tipo === "ok"
              ? "border-[#9A783C]/35 bg-[#EFEAE0]/60 text-[#161513]"
              : "border-red-500/35 bg-red-50 text-red-800"
          }`}
        >
          {status.tipo === "ok" ? (
            <Check className="h-4 w-4 text-[#9A783C] shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
          )}
          <span>{status.texto}</span>
        </div>
      )}

      <p className="text-[11px] text-[#5E584F]">
        Incluye paleta y tipografía, portada, orden de secciones, perfil
        institucional, zonas, servicios y preguntas frecuentes.
      </p>
    </section>
  );
}
