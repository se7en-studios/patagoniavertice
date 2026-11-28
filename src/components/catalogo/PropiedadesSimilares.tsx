import Link from "next/link";
import Image from "next/image";
import { coverImage } from "@/lib/property-images";
import { tipoLabel } from "./ui";

export interface SimilarItem {
  id: string;
  titulo: string;
  ciudad: string;
  barrio?: string | null;
  tipo: string | null;
  imagenes: string[] | null;
  precio?: number | null;
  moneda?: string;
}

export default function PropiedadesSimilares({
  items,
}: {
  items: SimilarItem[];
}) {
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="similares-titulo"
      className="py-16 lg:py-20 bg-[#070A10] border-t border-white/[0.08] no-print"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3 mb-3">
          <span className="h-px w-8 bg-dorado/75" />
          <span className="lux-eyebrow text-[10px] text-champagne">
            Selección Relacionada
          </span>
        </div>
        <h2
          id="similares-titulo"
          className="font-display text-[#F4EFE6] text-3xl lg:text-4xl mb-10"
        >
          Propiedades similares en{" "}
          <em className="rd-serif text-champagne">Río Negro</em>
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {items.map((p) => (
            <li key={p.id}>
              <Link
                href={`/proyectos/${p.id}`}
                className="group block rounded-3xl lux-surface lux-surface-hover overflow-hidden focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-champagne"
              >
                <div className="relative aspect-[16/11] overflow-hidden bg-[#070A10]">
                  <Image
                    src={coverImage(p.imagenes)}
                    alt={p.titulo}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-[1.06] transition-transform duration-1000 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-transparent to-transparent" />
                </div>
                <div className="p-6 space-y-2.5">
                  <p className="font-body text-champagne text-[10px] tracking-[0.2em] uppercase">
                    {p.ciudad}
                    {p.barrio ? ` · ${p.barrio}` : ""}
                    {p.tipo ? ` · ${tipoLabel[p.tipo] ?? p.tipo}` : ""}
                  </p>
                  <h3 className="font-display text-[#F4EFE6] text-xl leading-snug group-hover:text-champagne transition-colors">
                    {p.titulo}
                  </h3>
                  <p className="font-display italic text-champagne/90 text-base pt-1">
                    Valor privado
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
