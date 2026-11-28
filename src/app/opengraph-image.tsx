import { ImageResponse } from "next/og";
import { siteName, siteTagline, siteUrl } from "@/lib/seo";

export const alt = `${siteName} · ${siteTagline} — Provincia de Río Negro`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "edge";

export default function Image() {
  const logoUrl = `${siteUrl}/logo-altum-crop.png`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "72px 84px",
          background:
            "linear-gradient(135deg, #F7F4EE 0%, #EFEAE0 60%, #EAE3D6 100%)",
          color: "#161513",
          border: "2px solid rgba(154,120,60,0.35)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            maxWidth: "720px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                width: 48,
                height: 2,
                background: "#9A783C",
                display: "flex",
              }}
            />
            <div
              style={{
                display: "flex",
                fontSize: 18,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: "#9A783C",
                fontWeight: 600,
              }}
            >
              ESTELA MARI ROJAS · MAT. 35 RP 2026
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 78,
              fontWeight: 600,
              color: "#161513",
              letterSpacing: 3,
              lineHeight: 1.05,
            }}
          >
            {siteName}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 32,
              color: "#9A783C",
              marginTop: 14,
            }}
          >
            {siteTagline}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 23,
              color: "#4E4A43",
              marginTop: 26,
              lineHeight: 1.45,
            }}
          >
            Residencias exclusivas, desarrollos, chacras y tasaciones oficiales
            en Cipolletti, San Carlos de Bariloche, General Roca y Catriel —
            Provincia de Río Negro.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 265,
            height: 285,
            borderRadius: 32,
            background: "#FCFBF8",
            border: "2px solid rgba(154,120,60,0.45)",
            boxShadow: "0 20px 50px rgba(22,21,19,0.12)",
            padding: 28,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl}
            alt="Logo ALTUM SCI"
            width={195}
            height={228}
            style={{ objectFit: "contain" }}
          />
        </div>
      </div>
    ),
    size,
  );
}
