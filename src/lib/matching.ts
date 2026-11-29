import type { ClienteCRM } from "@/lib/crm-types";
import type { Propiedad } from "@/lib/supabase/types";

export interface PropiedadMatch {
  propiedad: Propiedad;
  score: number;
  razones: string[];
}

function normalizar(texto?: string | null): string {
  if (!texto) return "";
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

const SUBREGIONES_RN: Record<string, string[]> = {
  alto_valle: [
    "cipolletti",
    "general roca",
    "roca",
    "fernandez oro",
    "allen",
    "cinco saltos",
    "villa regina",
  ],
  cordillera: [
    "bariloche",
    "san carlos de bariloche",
    "dina huapi",
    "el bolson",
    "nahuel huapi",
  ],
  costa: ["viedma", "las grutas", "san antonio", "el condor"],
  norte: ["catriel", "campo grande"],
};

const TIPOLOGIA_PATTERNS: {
  tipo: NonNullable<Propiedad["tipo"]>;
  label: string;
  keywords: string[];
}[] = [
  {
    tipo: "chacra",
    label: "Chacra / Campo",
    keywords: ["chacra", "campo", "hectarea", "rural", "riego", "productiv", "finca"],
  },
  {
    tipo: "lote",
    label: "Lote / Terreno",
    keywords: ["lote", "terreno", "loteo", "parcela", "tierra", "fraccion"],
  },
  {
    tipo: "desarrollo",
    label: "Desarrollo",
    keywords: ["desarrollo", "pozo", "emprendimiento", "preventa", "torre", "edificio"],
  },
  {
    tipo: "alquiler",
    label: "Locación",
    keywords: ["alquiler", "locacion", "corporativ", "amoblad", "renta", "temporari"],
  },
  {
    tipo: "venta",
    label: "Residencia / Venta",
    keywords: [
      "casa",
      "residencia",
      "vivienda",
      "piscina",
      "barrio cerrado",
      "duplex",
      "departamento",
      "depto",
      "chalet",
      "villa",
    ],
  },
];

const STOPWORDS = new Set([
  "para",
  "con",
  "sin",
  "por",
  "del",
  "las",
  "los",
  "una",
  "uno",
  "unos",
  "unas",
  "que",
  "como",
  "sobre",
  "entre",
  "zona",
  "rio",
  "negro",
  "propiedad",
  "busqueda",
  "general",
  "carlos",
]);

function detectarSubregion(textoNormalizado: string): string | null {
  for (const [region, plazas] of Object.entries(SUBREGIONES_RN)) {
    if (plazas.some((p) => textoNormalizado.includes(p))) {
      return region;
    }
  }
  return null;
}

function extraerTokens(texto: string): string[] {
  return normalizar(texto)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 4 && !STOPWORDS.has(t));
}

function coincidenPlazas(zonaCliente: string, textoProp: string): boolean {
  if (!zonaCliente || !textoProp) return false;
  if (textoProp.includes(zonaCliente) || zonaCliente.includes(textoProp)) {
    return true;
  }
  const tokensZona = extraerTokens(zonaCliente);
  return tokensZona.some((t) => textoProp.includes(t));
}

/**
 * Calcula un puntaje de afinidad (0–100) entre un cliente del CRM y cada propiedad
 * disponible del catálogo, devolviendo las mejores coincidencias con razones legibles.
 */
export function matchPropiedadesParaCliente(
  cliente: ClienteCRM,
  propiedades: Propiedad[],
  limit = 3,
): PropiedadMatch[] {
  if (!cliente || !Array.isArray(propiedades) || propiedades.length === 0) {
    return [];
  }

  const zonaCliente = normalizar(cliente.zona_interes);
  const subregionCliente = detectarSubregion(zonaCliente);
  const perfilClienteTexto = normalizar(
    [
      cliente.propiedad_interes,
      ...(cliente.etiquetas ?? []),
      cliente.tipo,
    ]
      .filter(Boolean)
      .join(" "),
  );
  const tokensInteres = Array.from(
    new Set(
      extraerTokens(
        [cliente.propiedad_interes, ...(cliente.etiquetas ?? [])]
          .filter(Boolean)
          .join(" "),
      ),
    ),
  );

  // Tipologías detectadas explícitamente en la búsqueda del cliente
  const tipologiasBuscadas = TIPOLOGIA_PATTERNS.filter((p) =>
    p.keywords.some((kw) => perfilClienteTexto.includes(kw)),
  );

  const resultados: PropiedadMatch[] = [];

  for (const prop of propiedades) {
    if (prop.estado === "vendido") continue;

    let score = 0;
    const razones: string[] = [];

    const ciudadNorm = normalizar(prop.ciudad);
    const ubicacionPropNorm = normalizar(
      [prop.ciudad, prop.barrio, prop.ubicacion].filter(Boolean).join(" "),
    );
    const contenidoPropNorm = normalizar(
      [
        prop.titulo,
        prop.descripcion,
        prop.tipo,
        prop.barrio,
        ...(prop.caracteristicas ?? []),
      ]
        .filter(Boolean)
        .join(" "),
    );

    // 1. Afinidad de plaza / zona (hasta 45 pts)
    if (zonaCliente && coincidenPlazas(zonaCliente, ubicacionPropNorm)) {
      score += 45;
      razones.push(`Misma plaza: ${prop.ciudad}`);
    } else if (subregionCliente) {
      const subregionProp = detectarSubregion(ubicacionPropNorm);
      if (subregionProp && subregionProp === subregionCliente) {
        score += 22;
        razones.push(`Mismo corredor: ${prop.ciudad}`);
      }
    }

    // 2. Afinidad de tipología y operación (hasta 35 pts)
    let tipologiaPuntaje = 0;
    const matchDirectoTipo = tipologiasBuscadas.find(
      (t) =>
        prop.tipo === t.tipo ||
        t.keywords.some((kw) => contenidoPropNorm.includes(kw)),
    );

    if (matchDirectoTipo) {
      tipologiaPuntaje += 25;
      razones.push(`Coincide tipología (${matchDirectoTipo.label})`);
    } else if (
      (cliente.tipo === "inquilino" && prop.tipo === "alquiler") ||
      (cliente.tipo === "inversor" &&
        (prop.tipo === "lote" ||
          prop.tipo === "desarrollo" ||
          prop.tipo === "chacra")) ||
      (cliente.tipo === "comprador" && prop.tipo === "venta")
    ) {
      tipologiaPuntaje += 20;
      razones.push("Acorde al perfil del cliente");
    }

    // Coincidencia de palabras clave específicas (título, barrio, amenities)
    const tokensCoincidentes = tokensInteres.filter(
      (t) => !ciudadNorm.includes(t) && contenidoPropNorm.includes(t),
    );
    if (tokensCoincidentes.length > 0) {
      tipologiaPuntaje += Math.min(15, tokensCoincidentes.length * 6);
      if (razones.length < 3) {
        razones.push(
          `Afín a búsqueda (${tokensCoincidentes.slice(0, 2).join(", ")})`,
        );
      }
    }

    score += Math.min(35, tipologiaPuntaje);

    // 3. Presupuesto y disponibilidad (hasta 20 pts)
    const presupuesto = cliente.presupuesto_usd ?? null;
    if (
      presupuesto &&
      presupuesto > 0 &&
      prop.precio &&
      prop.precio > 0 &&
      normalizar(prop.moneda) === "usd"
    ) {
      const ratio = prop.precio / presupuesto;
      if (ratio >= 0.75 && ratio <= 1.2) {
        score += 15;
        razones.push("Dentro del presupuesto");
      } else if (ratio >= 0.55 && ratio <= 1.35) {
        score += 8;
        razones.push("Rango de inversión cercano");
      }
    } else if (score > 0) {
      // Propiedades con precio privado no se penalizan
      score += 10;
    }

    if (!prop.estado || prop.estado === "disponible") {
      score += 5;
    }

    const scoreFinal = Math.max(0, Math.min(100, Math.round(score)));
    if (scoreFinal >= 25) {
      resultados.push({
        propiedad: prop,
        score: scoreFinal,
        razones: razones.slice(0, 3),
      });
    }
  }

  return resultados
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (Number(b.propiedad.destacado) !== Number(a.propiedad.destacado)) {
        return Number(b.propiedad.destacado) - Number(a.propiedad.destacado);
      }
      return (b.propiedad.updated_at || "").localeCompare(
        a.propiedad.updated_at || "",
      );
    })
    .slice(0, limit);
}
