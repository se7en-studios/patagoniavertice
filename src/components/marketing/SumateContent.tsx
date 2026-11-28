"use client";

import { useState } from "react";
import { TrendingUp, MapPin, BookOpen, Users, Building2, Clock } from "lucide-react";

const beneficios = [
  {
    icon: TrendingUp,
    titulo: "Crecimiento real",
    descripcion: "Trabajá en proyectos que transforman regiones y generan impacto concreto en la Patagonia.",
  },
  {
    icon: MapPin,
    titulo: "Proyectos únicos",
    descripcion: "Participá en desarrollos exclusivos en la Provincia de Río Negro, del Alto Valle a la Cordillera.",
  },
  {
    icon: BookOpen,
    titulo: "Desarrollo profesional",
    descripcion: "Capacitación continua y posibilidades reales de crecimiento dentro de la empresa.",
  },
  {
    icon: Users,
    titulo: "Equipo humano",
    descripcion: "Un ambiente de trabajo colaborativo donde cada persona es parte del resultado final.",
  },
  {
    icon: Building2,
    titulo: "Proyectos propios",
    descripcion: "A diferencia de las grandes constructoras, participás en el proceso completo desde la idea hasta la entrega.",
  },
  {
    icon: Clock,
    titulo: "Estabilidad",
    descripcion: "Una empresa con visión de largo plazo y pipeline de proyectos asegurado para los próximos años.",
  },
];

const areas = [
  "Arquitectura",
  "Ingeniería Civil",
  "Administración",
  "Ventas y Comercial",
  "Obra / Terreno",
  "Logística",
  "Otro",
];

const FIELD =
  "w-full bg-[#FCFBF8] border border-[#161513]/15 rounded-2xl px-4 py-3 font-body text-[#161513] text-sm focus:outline-none focus:border-bronce transition-colors placeholder:text-[#5E584F]/70 [&>option]:bg-[#FCFBF8] [&>option]:text-[#161513]";
const LABEL =
  "font-body text-bronce text-[10px] tracking-[0.22em] uppercase mb-2 block";

function PostulacionForm() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [cvName, setCvName] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    await new Promise((r) => setTimeout(r, 800));
    setSending(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="lux-surface rounded-3xl p-8 sm:p-10 flex flex-col items-start gap-6">
        <div className="w-12 h-12 rounded-full bg-bronce/15 border border-bronce/35 flex items-center justify-center">
          <svg className="w-5 h-5 text-bronce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h3 className="font-display text-[#161513] text-3xl font-medium mb-3">¡Postulación recibida!</h3>
          <p className="font-body text-[#4E4A43] text-sm leading-relaxed max-w-sm font-light">
            Gracias por tu interés en ALTUM SCI. Revisaremos tu perfil desde dirección y te contactaremos a la brevedad.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="lux-surface rounded-3xl p-8 sm:p-10 flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="sumate-nombre" className={LABEL}>
            Nombre <span className="text-bronce">*</span>
          </label>
          <input
            id="sumate-nombre"
            type="text"
            name="nombre"
            required
            className={FIELD}
            placeholder="Tu nombre completo"
          />
        </div>
        <div>
          <label htmlFor="sumate-email" className={LABEL}>
            Email <span className="text-bronce">*</span>
          </label>
          <input
            id="sumate-email"
            type="email"
            name="email"
            required
            className={FIELD}
            placeholder="tu@email.com"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="sumate-tel" className={LABEL}>Teléfono</label>
          <input
            id="sumate-tel"
            type="tel"
            name="telefono"
            className={FIELD}
            placeholder="+54 9 299 000 0000"
          />
        </div>
        <div>
          <label htmlFor="sumate-area" className={LABEL}>
            Área de interés <span className="text-bronce">*</span>
          </label>
          <select
            id="sumate-area"
            name="area"
            required
            className={FIELD}
          >
            <option value="">Seleccioná un área</option>
            {areas.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="sumate-msg" className={LABEL}>Mensaje / Experiencia</label>
        <textarea
          id="sumate-msg"
          name="mensaje"
          rows={4}
          className={`${FIELD} resize-none`}
          placeholder="Contanos sobre tu experiencia y por qué querés sumarte..."
        />
      </div>

      <div>
        <span className={LABEL}>
          CV <span className="text-bronce">*</span>
          <span className="text-[#5E584F] normal-case tracking-normal ml-2 text-[10px]">PDF, DOC, DOCX · máx. 5MB</span>
        </span>
        <label className="inline-flex items-center gap-3 rounded-full border border-[#161513]/20 bg-[#F7F4EE] px-5 py-3 cursor-pointer hover:border-bronce transition-colors duration-200 group">
          <svg className="w-4 h-4 text-bronce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
          <span className="font-body text-[#4E4A43] text-xs tracking-[0.1em] group-hover:text-[#161513] transition-colors">
            {cvName ?? "Adjuntar CV"}
          </span>
          <input
            type="file"
            name="cv"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={(e) => setCvName(e.target.files?.[0]?.name ?? null)}
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={sending}
        className="mt-2 w-full sm:w-auto sm:self-start px-10 py-4 rounded-full btn-shimmer-ink text-[#FCFBF8] font-body text-[11px] tracking-[0.2em] font-semibold uppercase disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {sending ? "Enviando..." : "Enviar postulación"}
      </button>
    </form>
  );
}

export default function SumateContent() {
  return (
    <>
      {/* Beneficios */}
      <section className="py-24 bg-[#EFEAE0]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="h-px w-8 bg-bronce/70" />
                <span className="lux-eyebrow text-[10px] text-bronce">Por qué elegirnos</span>
              </div>
              <h2
                className="lux-display text-[#161513]"
                style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)" }}
              >
                Lo que te{" "}
                <em className="rd-serif text-bronce">ofrecemos</em>
              </h2>
            </div>
            <p className="font-body text-[#4E4A43] text-sm leading-relaxed max-w-xs font-light">
              Más que un puesto comercial: una carrera boutique con respaldo matriculado.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {beneficios.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.titulo}
                  className="lux-surface lux-surface-hover rounded-3xl p-8 sm:p-9 group relative overflow-hidden"
                >
                  <div className="text-bronce mb-5 transition-transform duration-300 group-hover:scale-110 origin-left">
                    <Icon size={26} strokeWidth={1.35} />
                  </div>
                  <h3 className="font-display text-[#161513] text-2xl font-medium mb-3 group-hover:text-bronce transition-colors">
                    {b.titulo}
                  </h3>
                  <p className="font-body text-[#4E4A43] text-sm leading-relaxed font-light">
                    {b.descripcion}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Formulario */}
      <section className="py-24 bg-[#F7F4EE] border-t border-[#161513]/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-14 lg:gap-16 items-start">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-5">
                <span className="h-px w-8 bg-bronce/70" />
                <span className="lux-eyebrow text-[10px] text-bronce">Postulate</span>
              </div>
              <h2
                className="lux-display text-[#161513] mb-6"
                style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)" }}
              >
                Mandanos tu{" "}
                <em className="rd-serif text-bronce">perfil</em>
              </h2>
              <p className="font-body text-[#4E4A43] text-sm leading-relaxed font-light">
                Completá el formulario y adjuntá tu CV. Revisamos cada postulación
                personalmente desde dirección y respondemos a todos.
              </p>
              <div className="mt-10 h-px bg-gradient-to-r from-bronce/40 to-transparent" />
            </div>
            <div className="lg:col-span-3">
              <PostulacionForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
