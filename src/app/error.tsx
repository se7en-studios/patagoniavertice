"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, ArrowRight } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="relative min-h-[78vh] flex items-center bg-[#F7F4EE]">
      <div className="mx-auto w-full max-w-3xl px-6 py-32 text-center">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.32em] text-[#9A783C]">
          Interrupción momentánea
        </p>
        <h1 className="mt-6 font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-[#161513]">
          Algo no salió <em className="italic text-[#9A783C]">como esperábamos</em>.
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-[15px] leading-relaxed text-[#4E4A43]">
          Hubo un problema al cargar esta sección. Podés reintentar o volver al
          inicio; si persiste, escribinos y te asistimos personalmente.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#161513] px-6 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#F7F4EE] transition-colors duration-500 hover:bg-[#9A783C]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reintentar
          </button>
          <Link
            href="/"
            className="inline-flex h-12 items-center gap-2.5 rounded-full border border-[#161513]/[0.14] bg-[#FCFBF8] px-6 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#161513] transition-colors duration-500 hover:border-[#9A783C]/55 hover:text-[#9A783C]"
          >
            Ir al inicio
            <ArrowRight className="h-3.5 w-3.5 text-[#9A783C]" />
          </Link>
        </div>
        {error.digest && (
          <p className="mt-10 text-[10px] uppercase tracking-[0.24em] text-[#5E584F]">
            Ref. {error.digest}
          </p>
        )}
      </div>
    </section>
  );
}
