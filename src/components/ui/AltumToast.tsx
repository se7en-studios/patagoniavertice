"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";

export interface AltumToastDetail {
  message: string;
  description?: string;
}

export function showAltumToast(message: string, description?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AltumToastDetail>("altum:toast", {
      detail: { message, description },
    }),
  );
}

interface ToastItem extends AltumToastDetail {
  id: number;
}

export default function AltumToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    let seq = 1;
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<AltumToastDetail>).detail;
      if (!detail?.message) return;
      const id = seq++;
      setToasts((prev) => [...prev.slice(-2), { id, ...detail }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    };
    window.addEventListener("altum:toast", onToast);
    return () => window.removeEventListener("altum:toast", onToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-20 lg:bottom-6 left-4 sm:left-6 z-[85] flex flex-col gap-2.5 max-w-sm pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#9A783C]/35 bg-[#FCFBF8]/[0.96] px-4 py-3.5 shadow-[0_20px_50px_-20px_rgba(22,21,19,0.28)] backdrop-blur-xl text-[#161513]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9A783C] mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="font-body text-xs font-medium text-[#161513] leading-snug">
              {t.message}
            </p>
            {t.description && (
              <p className="mt-0.5 font-body text-[11px] text-[#5E584F] leading-snug">
                {t.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              setToasts((prev) => prev.filter((item) => item.id !== t.id))
            }
            aria-label="Cerrar notificación"
            className="text-[#5E584F] hover:text-[#161513] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
