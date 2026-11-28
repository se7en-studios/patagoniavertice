"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { guardarLeadAltum } from "@/app/actions/leads-altum";
import { track } from "@/lib/analytics";

const schema = z.object({
  nombre: z.string().min(2, "Ingresá tu nombre completo").max(100),
  email: z.string().email("Ingresá un email válido"),
  telefono: z.string().max(30).optional().or(z.literal("")),
  tipo_consulta: z
    .enum(["venta", "alquiler", "consultoria", "contratos"] as const)
    .refine((v) => v !== undefined, {
      message: "Seleccioná el tipo de consulta",
    }),
  mensaje: z
    .string()
    .min(10, "El mensaje debe tener al menos 10 caracteres")
    .max(2000),
});

type FormValues = z.infer<typeof schema>;

const TIPOS: { value: FormValues["tipo_consulta"]; label: string }[] = [
  { value: "venta", label: "Compra / Venta" },
  { value: "alquiler", label: "Locación" },
  { value: "consultoria", label: "Tasación / Consultoría" },
  { value: "contratos", label: "Marco Legal" },
];

const inputBase =
  "w-full bg-transparent border-b border-[#161513]/20 py-3.5 font-body text-[#161513] text-sm " +
  "focus:outline-none focus:border-[#9A783C] transition-colors duration-300 placeholder:text-[#5E584F]";

const labelBase =
  "font-body text-[#9A783C] font-medium text-[9.5px] tracking-[0.24em] uppercase mb-2 block";

type ToastState = { type: "success" | "error"; message: string } | null;

function Toast({ toast, onClose }: { toast: ToastState; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(onClose, 4500);
    return () => clearTimeout(id);
  }, [toast, onClose]);

  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div
      role="alert"
      className={`fixed bottom-6 right-6 z-50 flex items-start gap-3 px-5 py-4 max-w-sm rounded-2xl border font-body text-sm leading-relaxed shadow-2xl ${
        isSuccess
          ? "bg-[#FCFBF8] border-[#9A783C]/40 text-[#161513]"
          : "bg-red-50 border-red-300 text-red-900"
      }`}
    >
      <span className="shrink-0 mt-0.5 text-[#9A783C]">
        {isSuccess ? "✓" : "!"}
      </span>
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar"
        className="ml-auto shrink-0 opacity-50 hover:opacity-100 transition-opacity"
      >
        ✕
      </button>
    </div>
  );
}

export default function FormularioContacto() {
  const [toast, setToast] = useState<ToastState>(null);
  const [renderedAt] = useState(() => Date.now());
  const honeypotRef = useRef<HTMLInputElement>(null);
  const searchParams = useSearchParams();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tipo_consulta: "venta",
    },
  });

  const propiedadQuery = searchParams.get("propiedad");

  useEffect(() => {
    if (propiedadQuery) {
      setValue(
        "mensaje",
        `Hola Estela, quisiera solicitar el valor privado y coordinar una visita para la propiedad: ${propiedadQuery}.`,
        { shouldValidate: true },
      );
      setValue("tipo_consulta", "venta", { shouldValidate: true });
    }
  }, [propiedadQuery, setValue]);

  const tipoSeleccionado = watch("tipo_consulta");

  const onSubmit = async (data: FormValues) => {
    const result = await guardarLeadAltum({
      nombre: data.nombre,
      email: data.email,
      telefono: data.telefono || undefined,
      tipo_consulta: data.tipo_consulta,
      mensaje: data.mensaje,
      origen: propiedadQuery ? "contacto_propiedad" : "contacto",
      empresa_web: honeypotRef.current?.value,
      renderedAt,
    });

    if (result.success) {
      track("lead_submit", {
        origen: propiedadQuery ? "contacto_propiedad" : "contacto",
        tipo_consulta: data.tipo_consulta,
      });
      setToast({
        type: "success",
        message:
          "Consulta enviada. Estela responderá personalmente a la brevedad.",
      });
      reset();
    } else {
      setToast({
        type: "error",
        message: result.error ?? "Error al enviar. Intentá de nuevo.",
      });
    }
  };

  return (
    <>
      {propiedadQuery && (
        <div className="mb-6 p-4 rounded-2xl border border-[#9A783C]/35 bg-[#EFEAE0] text-[#161513] font-body text-xs flex items-center gap-2.5">
          <span className="text-[#9A783C]">✦</span>
          <span>
            Consultando por:{" "}
            <strong className="text-[#9A783C] font-medium">
              {propiedadQuery}
            </strong>
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-7"
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "-10000px",
            width: 1,
            height: 1,
            overflow: "hidden",
          }}
        >
          <label>
            Empresa web
            <input
              ref={honeypotRef}
              type="text"
              name="empresa_web"
              tabIndex={-1}
              autoComplete="off"
              defaultValue=""
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
          <div>
            <label className={labelBase}>
              Nombre <span className="text-[#9A783C]">*</span>
            </label>
            <input
              type="text"
              placeholder="Su nombre completo"
              className={inputBase}
              {...register("nombre")}
            />
            {errors.nombre && (
              <p className="font-body text-red-700 text-[11px] mt-1.5">
                {errors.nombre.message}
              </p>
            )}
          </div>
          <div>
            <label className={labelBase}>
              Email <span className="text-[#9A783C]">*</span>
            </label>
            <input
              type="email"
              placeholder="nombre@dominio.com"
              className={inputBase}
              {...register("email")}
            />
            {errors.email && (
              <p className="font-body text-red-700 text-[11px] mt-1.5">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className={labelBase}>Teléfono / WhatsApp</label>
          <input
            type="tel"
            placeholder="+54 9 299 000 0000"
            className={inputBase}
            {...register("telefono")}
          />
        </div>

        <div>
          <label className={labelBase}>
            Motivo de la consulta <span className="text-[#9A783C]">*</span>
          </label>
          <div className="flex flex-wrap gap-2 mt-1">
            {TIPOS.map((t) => {
              const selected = tipoSeleccionado === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() =>
                    setValue("tipo_consulta", t.value, { shouldValidate: true })
                  }
                  className={`font-body text-[10px] font-medium tracking-[0.2em] uppercase px-4 py-2 rounded-full border transition-all duration-300 ${
                    selected
                      ? "border-[#161513] bg-[#161513] text-[#F7F4EE]"
                      : "border-[#161513]/[0.15] bg-[#F7F4EE] text-[#4E4A43] hover:border-[#9A783C] hover:text-[#161513]"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          {errors.tipo_consulta && (
            <p className="font-body text-red-700 text-[11px] mt-1.5">
              {errors.tipo_consulta.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelBase}>
            Mensaje <span className="text-[#9A783C]">*</span>
          </label>
          <textarea
            rows={4}
            placeholder="Cuéntenos qué propiedad busca o en qué localidad de Río Negro desea asesoramiento..."
            className={inputBase}
            {...register("mensaje")}
          />
          {errors.mensaje && (
            <p className="font-body text-red-700 text-[11px] mt-1.5">
              {errors.mensaje.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-shimmer-ink mt-2 w-full sm:w-auto px-12 py-4 rounded-full text-[#F7F4EE] font-body text-[11px] tracking-[0.22em] font-medium uppercase disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2.5"
        >
          {isSubmitting ? "Enviando..." : "Enviar Consulta Privada"}
        </button>
      </form>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
