import { ImageResponse } from "next/og";
import { getPublicada } from "@/lib/db";
import { coverImage } from "@/lib/property-images";
import { siteName, siteUrl } from "@/lib/seo";

export const alt = `Propiedad en Río Negro — ${siteName}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 1_500_000;
const PHOTO_MIMES = ["image/jpeg", "image/png"];

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

async function loadPhoto(src: string): Promise<string | null> {
  try {
    const isAbsolute = src.startsWith("http://") || src.startsWith("https://");
    const url = isAbsolute
      ? src
      : `${siteUrl}${src.startsWith("/") ? "" : "/"}${src}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const mime = (res.headers.get("content-type") ?? "").split(";")[0];
    if (!res.ok || !PHOTO_MIMES.includes(mime)) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.length > MAX_IMAGE_BYTES) return null;
    return `data:${mime};base64,${toBase64(bytes)}`;
  } catch {
    return null;
  }
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let titulo = "Propiedad Exclusiva en Río Negro";
  let ciudad = "Provincia de Río Negro";
  let photo: string | null = null;

  try {
    const data = await getPublicada(id);
    if (data) {
      titulo = String(data.titulo).slice(0, 90);
      ciudad = data.ciudad ? `${data.ciudad}, Río Negro` : "Provincia de Río Negro";
      photo = await loadPhoto(coverImage(data.imagenes));
    }
  } catch {
    /* diseño genérico */
  }

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "linear-gradient(135deg, #F7F4EE 0%, #EFEAE0 100%)",
        color: "#161513",
        border: "2px solid rgba(154,120,60,0.35)",
      }}
    >
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          width={520}
          height={630}
          style={{ objectFit: "cover" }}
          alt=""
        />
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 64,
          flex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 22,
            color: "#9A783C",
            letterSpacing: 4,
            fontWeight: 600,
          }}
        >
          {siteName} · RÍO NEGRO
        </div>
        <div
          style={{
            display: "flex",
            fontSize: photo ? 48 : 64,
            fontWeight: 600,
            color: "#161513",
            marginTop: 24,
            lineHeight: 1.12,
          }}
        >
          {titulo}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 28,
            marginTop: 20,
            color: "#4E4A43",
          }}
        >
          {ciudad}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 30,
            marginTop: 32,
            color: "#9A783C",
            fontStyle: "italic",
          }}
        >
          Valor privado · Consulta confidencial
        </div>
      </div>
    </div>,
    size,
  );
}
