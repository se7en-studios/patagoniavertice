export interface GuiaFaq {
  pregunta: string;
  respuesta: string;
}

export interface GuiaSeccion {
  titulo: string;
  contenido: string[];
}

export interface GuiaTablaFila {
  criterio: string;
  opcionA: string;
  opcionB: string;
}

export interface GuiaSeoArticle {
  slug: string;
  tipo: "Comparativa" | "Guía Práctica" | "Patrimonio";
  titulo: string;
  subtitulo: string;
  fechaPublicacion: string;
  fechaActualizacion: string;
  tiempoLectura: string;
  respuestaDirecta: string;
  keywords: string[];
  tablaHeaders?: { colA: string; colB: string };
  tablaComparativa?: GuiaTablaFila[];
  secciones: GuiaSeccion[];
  ctaTexto: string;
  ctaHref: string;
  faqs: GuiaFaq[];
}

export const GUIAS_SEO: GuiaSeoArticle[] = [
  {
    slug: "cipolletti-vs-bariloche-patrimonio-inmobiliario-rio-negro",
    tipo: "Comparativa",
    titulo:
      "Cipolletti vs. San Carlos de Bariloche: ¿Qué enclave de Río Negro elegir según tu objetivo patrimonial?",
    subtitulo:
      "Análisis de perfiles residenciales, liquidez, estilo de vida y criterios de selección dentro de la Provincia de Río Negro.",
    fechaPublicacion: "2026-10-15",
    fechaActualizacion: "2026-11-20",
    tiempoLectura: "4 min",
    respuestaDirecta:
      "Cipolletti lidera en el Alto Valle de Río Negro por su oferta de barrios cerrados consolidados, conectividad diaria y liquidez residencial permanente. San Carlos de Bariloche se distingue en la cordillera rionegrina por propiedades de montaña de alta exclusividad, vistas abiertas y demanda internacional. La elección depende de si priorizás residencia principal o refugio cordillerano de proyección global.",
    keywords: [
      "propiedades cipolletti rio negro",
      "residencias bariloche rio negro",
      "inmobiliaria de lujo rio negro",
      "donde invertir en rio negro",
    ],
    tablaHeaders: {
      colA: "Cipolletti (Alto Valle)",
      colB: "San Carlos de Bariloche (Cordillera)",
    },
    tablaComparativa: [
      {
        criterio: "Tipología predominante",
        opcionA: "Residencias en barrios cerrados y semipisos de categoría",
        opcionB: "Casas de autor en montaña, lotes panorámicos y refugios",
      },
      {
        criterio: "Entorno natural",
        opcionA: "Clima templado-seco de valle y arboledas residenciales",
        opcionB: "Bosque andino, lagos glaciales y paisaje cordillerano",
      },
      {
        criterio: "Perfil de demanda",
        opcionA: "Familias, ejecutivos y patrimonio residencial permanente",
        opcionB: "Segunda residencia, compradores nacionales e internacionales",
      },
      {
        criterio: "Política comercial ALTUM SCI",
        opcionA: "Valores privados y visitas coordinadas bajo reserva",
        opcionB: "Valores privados y representación presencial o remota",
      },
    ],
    secciones: [
      {
        titulo: "1. Cipolletti: solidez residencial en el Alto Valle",
        contenido: [
          "Cipolletti concentra algunos de los barrios privados y sectores residenciales más valorados de la Provincia de Río Negro. Su infraestructura urbana consolidada, tranquilidad y entorno verde sostienen una demanda constante durante todo el año.",
          "En ALTUM SCI auditamos cada propiedad antes de incorporarla a cartera, verificando escritura perfecta, planos aprobados y calidad constructiva real.",
        ],
      },
      {
        titulo: "2. San Carlos de Bariloche: exclusividad cordillerana",
        contenido: [
          "La cordillera rionegrina ofrece activos verdaderamente irrepetibles por geografía y vistas. Cada adquisición exige un análisis urbanístico y dominial detallado que proteja la privacidad y la proyección de largo plazo del comprador.",
        ],
      },
    ],
    ctaTexto: "Solicitar entrevista privada sobre Río Negro",
    ctaHref: "/contacto",
    faqs: [
      {
        pregunta: "¿ALTUM SCI opera únicamente en la Provincia de Río Negro?",
        respuesta:
          "Sí. Nuestra práctica profesional se enfoca exclusivamente en la Provincia de Río Negro bajo matrícula oficial del Colegio de Martilleros y Corredores Públicos de Río Negro (Mat. 35 RP 2026).",
      },
      {
        pregunta: "¿Cómo conocer los valores de las propiedades disponibles?",
        respuesta:
          "Por criterio de confidencialidad patrimonial, los valores y condiciones de cada propiedad se comparten únicamente de forma privada con interesados calificados.",
      },
    ],
  },
  {
    slug: "compra-propiedades-a-distancia-rio-negro-protocolo-notarial",
    tipo: "Guía Práctica",
    titulo:
      "Cómo adquirir una propiedad en Río Negro a distancia con respaldo colegiado",
    subtitulo:
      "Los pasos técnicos, notariales y de auditoría dominial para operar desde Buenos Aires o el exterior con tranquilidad absoluta.",
    fechaPublicacion: "2026-10-20",
    fechaActualizacion: "2026-11-20",
    tiempoLectura: "4 min",
    respuestaDirecta:
      "Adquirir una propiedad en la Provincia de Río Negro sin residir localmente es completamente seguro cuando se sigue un protocolo colegiado: selección curada, recorrido privado en vivo en alta definición, auditoría completa de dominio e inhibiciones, coordinación con escribanía y firma mediante poder especial o presencia programada únicamente para la escritura.",
    keywords: [
      "comprar propiedad rio negro a distancia",
      "escribania rio negro compra remota",
      "martillera matriculada rio negro",
    ],
    secciones: [
      {
        titulo: "1. Auditoría dominial antes de cualquier reserva",
        contenido: [
          "Antes de avanzar con una oferta formal, verificamos el estado registral completo en la Provincia de Río Negro: titularidad de dominio, ausencia de gravámenes o inhibiciones, planos de mensura vigentes y situación impositiva.",
        ],
      },
      {
        titulo: "2. Inspección privada en vivo y coordinación notarial",
        contenido: [
          "Realizamos recorridos detallados por videollamada en tiempo real, mostrando entorno, accesos y terminaciones. Luego coordinamos cada instancia con escribano de confianza hasta la entrega efectiva de la posesión.",
        ],
      },
    ],
    ctaTexto: "Coordinar asesoría para compra remota",
    ctaHref: "/contacto",
    faqs: [
      {
        pregunta: "¿Es necesario viajar a Río Negro para iniciar la operación?",
        respuesta:
          "No es imprescindible para la etapa de selección, auditoría ni reserva. Incluso la escrituración puede coordinarse con poder notarial debidamente legalizado.",
      },
    ],
  },
  {
    slug: "tasacion-oficial-colegiada-rio-negro-criterios",
    tipo: "Patrimonio",
    titulo:
      "Tasación oficial colegiada en Río Negro: cómo se determina el valor real de un inmueble exclusivo",
    subtitulo:
      "Por qué las propiedades de categoría requieren dictamen pericial de una martillera matriculada y no estimaciones automáticas.",
    fechaPublicacion: "2026-10-25",
    fechaActualizacion: "2026-11-20",
    tiempoLectura: "3 min",
    respuestaDirecta:
      "Una tasación oficial en la Provincia de Río Negro firmada por Martillera Pública Colegiada (Mat. 35 RP 2026) evalúa comparables reales de escritura, calidad constructiva, orientación, entorno y situación dominial. A diferencia de calculadoras automáticas, el dictamen técnico tiene validez notarial, bancaria y judicial, y protege el patrimonio del propietario.",
    keywords: [
      "tasacion oficial rio negro",
      "tasacion cipolletti general roca",
      "martillera matriculada mat 35 rp",
    ],
    secciones: [
      {
        titulo: "1. Precisión sobre cierres efectivos",
        contenido: [
          "En el segmento de propiedades exclusivas, los valores publicados en portales masivos suelen distorsionar la realidad. Nuestro dictamen se apoya en escrituras efectivas y conocimiento directo de cada barrio y corredor rionegrino.",
        ],
      },
      {
        titulo: "2. Confidencialidad y estrategia de posicionamiento",
        contenido: [
          "El informe se entrega bajo reserva al propietario y sirve tanto para definir una estrategia de venta privada como para trámites bancarios, sucesorios o societarios.",
        ],
      },
    ],
    ctaTexto: "Solicitar tasación oficial confidencial",
    ctaHref: "/#sec-tasador",
    faqs: [
      {
        pregunta: "¿Cuánto tiempo demora la entrega del dictamen?",
        respuesta:
          "Una vez realizado el relevamiento y revisada la documentación del inmueble en Río Negro, entregamos el informe técnico firmado en 24 a 48 horas hábiles.",
      },
    ],
  },
];

export function getGuiaBySlug(slug: string): GuiaSeoArticle | undefined {
  return GUIAS_SEO.find((g) => g.slug === slug);
}
