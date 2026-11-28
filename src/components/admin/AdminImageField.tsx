"use client";

import { useState } from "react";
import { RotateCcw, Upload } from "lucide-react";
import { compressImageToDataUrl } from "@/components/admin/AdminUI";

const BANCO_EDITORIAL = [
  { url: "/luxury/bariloche-estate.jpg", label: "Bariloche" },
  { url: "/luxury/cipolletti-villa.jpg", label: "Cipolletti" },
  { url: "/luxury/roca-chacra.jpg", label: "Chacra Roca" },
  { url: "/luxury/private-salon.jpg", label: "Private Salon" },
  { url: "/estela-avatar.jpg", label: "Retrato Estela" },
  { url: "/logo-altum-crop.png", label: "Logo ALTUM" },
];

interface AdminImageFieldProps {
  label: string;
  value: string;
  defaultValue: string;
  onChange: (url: string) => void;
  showBank?: boolean;
  aspect?: "video" | "square";
}

export default function AdminImageField({
  label,
  value,
  defaultValue,
  onChange,
  showBank = true,
  aspect = "video",
}: AdminImageFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    setUploading(true);
    setErr(null);
    try {
      const dataUrl = await compressImageToDataUrl(file, 1400, 0.82);
      onChange(dataUrl);
    } catch {
      setErr("No se pudo procesar la imagen. Probá con JPG o PNG.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5 rounded-2xl border border-[#161513]/[0.1] bg-[#F7F4EE]/80 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#5E584F]">
          {label}
        </span>
        <div className="flex items-center gap-1.5">
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#9A783C]/45 bg-[#9A783C]/10 px-2.5 py-1 text-[10.5px] font-medium text-[#9A783C] cursor-pointer hover:bg-[#9A783C]/20 transition-colors">
            <Upload className="h-3 w-3" />
            <span>{uploading ? "Subiendo..." : "Subir foto"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
          {value !== defaultValue && (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              title="Restaurar imagen original"
              className="inline-flex items-center gap-1 rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] px-2 py-1 text-[10px] text-[#5E584F] hover:text-[#161513]"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div
          className={`relative shrink-0 overflow-hidden rounded-xl border border-[#161513]/[0.12] bg-[#EFEAE0] ${
            aspect === "square" ? "h-16 w-16" : "h-16 w-28"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value || defaultValue}
            alt={label}
            className="h-full w-full object-cover object-top"
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/luxury/bariloche-estate.jpg o https://..."
          className="w-full flex-1 rounded-xl border border-[#161513]/[0.12] bg-[#FCFBF8] px-3 py-2 text-xs text-[#161513] placeholder:text-[#5E584F]/60 focus:border-[#9A783C] focus:outline-none"
        />
      </div>

      {showBank && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {BANCO_EDITORIAL.map((b) => (
            <button
              key={b.url}
              type="button"
              onClick={() => onChange(b.url)}
              className={`rounded-full border px-2.5 py-0.5 text-[10px] transition-colors ${
                value === b.url
                  ? "border-[#9A783C] bg-[#9A783C]/15 text-[#161513] font-medium"
                  : "border-[#161513]/10 bg-[#FCFBF8] text-[#5E584F] hover:border-[#9A783C]/50"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      )}

      {err && <p className="text-[11px] text-red-700">{err}</p>}
    </div>
  );
}
