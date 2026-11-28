// Fuente única de las preguntas frecuentes (la usan FAQ.tsx y FaqJsonLd).
export interface FAQData {
  categoria: "Adquisición" | "Tasaciones" | "Gestión Patrimonial" | "Marco Legal";
  pregunta: string;
  respuesta: string;
}

export const faqs: FAQData[] = [
  {
    categoria: "Adquisición",
    pregunta: "¿En qué localidades opera ALTUM SCI?",
    respuesta:
      "Operamos exclusivamente en la Provincia de Río Negro, con foco en Cipolletti, San Carlos de Bariloche, General Roca, Catriel, Viedma y Las Grutas. Cada propiedad de nuestra cartera es auditada personalmente antes de su presentación.",
  },
  {
    categoria: "Adquisición",
    pregunta: "¿Por qué los valores de las propiedades se informan de manera privada?",
    respuesta:
      "Trabajamos bajo estándares de discreción patrimonial propios del segmento inmobiliario de alta gama. Los valores, condiciones de negociación y carpetas técnicas se comparten de forma confidencial en entrevista directa con la titular.",
  },
  {
    categoria: "Adquisición",
    pregunta: "¿Puedo adquirir una propiedad en Río Negro si resido en otra provincia o en el exterior?",
    respuesta:
      "Sí. Contamos con un protocolo integral para clientes no residentes: recorridos privados por videollamada en alta definición, auditoría dominial completa, coordinación con escribanía y firma remota con respaldo colegiado.",
  },
  {
    categoria: "Tasaciones",
    pregunta: "¿Cómo se realiza una tasación oficial con ALTUM SCI?",
    respuesta:
      "Las tasaciones están a cargo de la Martillera y Corredora Pública Estela Mari Rojas (Mat. 35 RP 2026). Elaboramos un dictamen técnico basado en comparables efectivos de cierre en Río Negro, calidad constructiva, entorno y proyección patrimonial.",
  },
  {
    categoria: "Gestión Patrimonial",
    pregunta: "¿Ofrecen comercialización confidencial (off-market) para propietarios?",
    respuesta:
      "Sí. Para propietarios que priorizan privacidad absoluta, gestionamos la venta mediante cartera reservada y presentación directa a compradores previamente calificados, sin exposición pública masiva.",
  },
  {
    categoria: "Marco Legal",
    pregunta: "¿Qué documentación se verifica antes de concretar una operación?",
    respuesta:
      "Auditamos escritura traslativa de dominio o título perfecto, planos de mensura y obra aprobados, estado parcelario, informes de dominio e inhibiciones y libre deuda provincial y municipal en Río Negro.",
  },
  {
    categoria: "Marco Legal",
    pregunta: "¿Las operaciones cuentan con respaldo colegiado oficial?",
    respuesta:
      "Todas las operaciones, reservas y boletos son supervisados bajo matrícula vigente del Colegio de Martilleros y Corredores Públicos de la Provincia de Río Negro (IV Circunscripción · Mat. 35 RP 2026).",
  },
];
