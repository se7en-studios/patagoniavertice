"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [useEmail, setUseEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          email: useEmail ? email : undefined,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const sp = new URLSearchParams(window.location.search);
        const next = sp.get("next") || "/admin";
        const safeNext =
          next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
        window.location.href = safeNext;
      } else {
        setError(data.error || "Clave o credenciales incorrectas");
      }
    } catch {
      setError("Error al conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#F7F4EE] text-[#161513]">
      {/* Aura arquitectónica cálida */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(880px circle at 50% 10%, rgba(154,120,60,0.12), transparent 62%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(22,21,19,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(22,21,19,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(ellipse at center, black 25%, transparent 72%)",
        }}
      />

      <div className="w-full max-w-md rounded-3xl bg-[#FCFBF8] border border-[#161513]/[0.1] p-8 md:p-10 shadow-[0_32px_90px_-32px_rgba(22,21,19,0.22)] relative z-10">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-2xl bg-[#F7F4EE] border border-[#161513]/[0.1] px-4 py-2.5 shadow-sm mb-5 hover:border-[#9A783C]/50 transition-colors"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-altum-crop.png"
              alt="ALTUM SCI"
              className="h-11 mx-auto w-auto object-contain"
            />
          </Link>
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="h-px w-6 bg-[#9A783C]/60" />
            <span className="font-body text-[#9A783C] text-[10px] tracking-[0.26em] uppercase font-semibold">
              Private Office · CRM
            </span>
            <span className="h-px w-6 bg-[#9A783C]/60" />
          </div>
          <h1 className="font-display text-3xl text-[#161513] font-medium">
            Acceso Propietaria &amp; Gestión
          </h1>
          <p className="font-body text-[#5E584F] text-xs mt-1.5">
            Administración privada de cartera, leads y contenidos en Río Negro.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 rounded-2xl bg-[#EFEAE0] p-1 mb-6">
          <button
            type="button"
            onClick={() => setUseEmail(false)}
            className={`py-2 rounded-xl font-body tracking-[0.18em] uppercase transition-all text-[10px] font-semibold ${
              !useEmail
                ? "bg-[#FCFBF8] text-[#161513] shadow-sm"
                : "text-[#5E584F] hover:text-[#161513]"
            }`}
          >
            Clave Maestra
          </button>
          <button
            type="button"
            onClick={() => setUseEmail(true)}
            className={`py-2 rounded-xl font-body tracking-[0.18em] uppercase transition-all text-[10px] font-semibold ${
              useEmail
                ? "bg-[#FCFBF8] text-[#161513] shadow-sm"
                : "text-[#5E584F] hover:text-[#161513]"
            }`}
          >
            Email &amp; Clave
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {useEmail && (
            <div>
              <label className="block font-body text-[#9A783C] text-[10px] uppercase tracking-[0.22em] font-semibold mb-1.5">
                Email Corporativo
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="altumsci@gmail.com"
                className="w-full rounded-2xl border border-[#161513]/15 bg-[#F7F4EE] px-4 py-3 text-sm text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block font-body text-[#9A783C] text-[10px] uppercase tracking-[0.22em] font-semibold mb-1.5">
              {useEmail ? "Contraseña" : "PIN / Clave Maestra"}
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-[#9A783C]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                className="w-full rounded-2xl border border-[#161513]/15 bg-[#F7F4EE] pl-10 pr-4 py-3 text-sm text-[#161513] placeholder:text-[#5E584F]/70 focus:border-[#9A783C] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-shimmer-ink w-full inline-flex items-center justify-center gap-2.5 rounded-full py-3.5 px-6 text-[#FCFBF8] font-body text-[11px] font-semibold uppercase tracking-[0.22em] disabled:opacity-50"
          >
            <span>{loading ? "Verificando..." : "Ingresar al Panel"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#161513]/10 flex items-center justify-between text-[11px] text-[#5E584F]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#9A783C]" />
            Mat. 35 RP 2026
          </span>
          <Link
            href="/"
            className="hover:text-[#9A783C] transition-colors font-medium"
          >
            ← Volver al sitio
          </Link>
        </div>
      </div>
    </div>
  );
}
