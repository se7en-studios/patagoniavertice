"use client";

import { useEffect } from "react";
import { buildThemeCssVars, type ThemeConfig } from "@/lib/site-config-types";

/** Escucha cambios en vivo enviados por /admin/configuracion vía postMessage para vista previa instantánea. */
export default function ThemeLivePreviewBridge() {
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type !== "altum:theme-preview" || !e.data.theme) return;
      const theme = e.data.theme as ThemeConfig;
      let styleEl = document.getElementById("altum-theme-vars");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "altum-theme-vars";
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = buildThemeCssVars(theme);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return null;
}
