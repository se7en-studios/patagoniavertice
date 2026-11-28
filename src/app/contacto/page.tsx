import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import { MapPin, Mail, Phone, ShieldCheck } from "lucide-react";
import FormularioContacto from "@/components/marketing/FormularioContacto";
import { PatagoniaTopographyCanvas } from "@/components/ui/PatagoniaTopographyCanvas";
import { WHATSAPP_URL } from "@/lib/constants";

export const metadata: Metadata = pageMeta({
  title: "Contacto Privado",
  description:
    "Asesoramiento confidencial con Estela Mari Rojas (Mat. 35 RP 2026). Propiedades exclusivas, tasaciones y consultoría patrimonial en la Provincia de Río Negro.",
  path: "/contacto",
});

const WA_HREF =
  "https://wa.me/5492996095742?text=Hola%20Estela%20(ALTUM%20SCI)%2C%20quisiera%20coordinar%20una%20consulta%20privada%20en%20la%20Provincia%20de%20R%C3%ADo%20Negro.";

const contactInfo = [
  {
    Icon: MapPin,
    label: "Jurisdicción",
    value: "Cipolletti · San Carlos de Bariloche · General Roca · Catriel\nProvincia de Río Negro",
    href: "https://maps.google.com/?q=Cipolletti,+Rio+Negro,+Argentina",
  },
  {
    Icon: Mail,
    label: "Correo Privado",
    value: "altumsci@gmail.com",
    href: "mailto:altumsci@gmail.com",
  },
  {
    Icon: Phone,
    label: "Línea Directa & WhatsApp",
    value: "+54 9 299 609-5742",
    href: WA_HREF,
  },
];

export default function ContactoPage() {
  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#F7F4EE] text-[#161513]">
      {/* ── Panel Izquierdo Editorial Claro ── */}
      <div className="relative lg:w-1/2 lg:sticky lg:top-0 lg:h-screen overflow-hidden border-b lg:border-b-0 lg:border-r border-[#161513]/[0.09] bg-[#EFEAE0]">
        <div className="absolute inset-0">
          <Image
            src="/luxury/private-salon.jpg"
            alt="ALTUM SCI — Private Office Provincia de Río Negro"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover opacity-35"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#F7F4EE] via-[#F7F4EE]/80 to-[#F7F4EE]/65" />
        <PatagoniaTopographyCanvas variant="light" className="opacity-65" />
        <div className="grain-overlay absolute inset-0 opacity-[0.025]" />

        <div className="relative h-full flex flex-col justify-end p-8 sm:p-12 lg:p-16 pt-36">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              Atención Confidencial · Río Negro
            </span>
          </div>

          <h1
            className="lux-display text-[#161513] mb-5"
            style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)" }}
          >
            Su patrimonio en{" "}
            <em className="rd-serif text-[#9A783C]">buenas manos.</em>
          </h1>

          <p className="font-body text-[#4E4A43] text-sm leading-relaxed mb-10 max-w-sm font-normal">
            Todas las consultas son atendidas personalmente por la titular de la
            firma bajo estricta confidencialidad.
          </p>

          <div className="space-y-5 mb-10">
            {contactInfo.map(({ Icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl border border-[#161513]/[0.1] bg-[#FCFBF8]/90 flex items-center justify-center text-[#9A783C] shrink-0 shadow-sm">
                  <Icon className="w-4 h-4" strokeWidth={1.6} />
                </div>
                <div>
                  <p className="font-body text-[#9A783C] font-medium text-[9.5px] uppercase tracking-[0.22em] mb-1">
                    {label}
                  </p>
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="font-body text-[#161513] text-xs sm:text-sm hover:text-[#9A783C] transition-colors whitespace-pre-line"
                  >
                    {value}
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2.5 text-xs font-body text-[#4E4A43] pt-6 border-t border-[#161513]/[0.1]">
            <ShieldCheck className="w-4 h-4 text-[#9A783C] shrink-0" />
            <span>Estela Mari Rojas · Martillera Pública Mat. 35 RP 2026</span>
          </div>
        </div>
      </div>

      {/* ── Panel Derecho: Formulario Privado ── */}
      <div className="lg:w-1/2 bg-[#FCFBF8] flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-24 lg:py-32 min-h-screen">
        <div className="max-w-lg w-full mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-8 bg-[#9A783C]" />
            <span className="lux-eyebrow text-[10px] text-[#9A783C]">
              Consulta Directa
            </span>
          </div>

          <h2
            className="lux-display text-[#161513] mb-8"
            style={{ fontSize: "clamp(2rem, 3.2vw, 2.8rem)" }}
          >
            Inicie una{" "}
            <em className="rd-serif text-[#9A783C]">conversación privada</em>
          </h2>

          <Suspense
            fallback={
              <div className="p-8 text-[#5E584F] font-body text-xs">
                Cargando formulario...
              </div>
            }
          >
            <FormularioContacto />
          </Suspense>

          <div className="mt-10 pt-8 border-t border-[#161513]/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="font-body text-[#5E584F] text-xs">
              ¿Prefiere escribir directamente por WhatsApp?
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-[#161513]/[0.18] bg-[#F7F4EE] px-6 py-2.5 font-body text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#161513] hover:bg-[#161513] hover:text-[#F7F4EE] transition-colors"
            >
              Abrir WhatsApp →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
