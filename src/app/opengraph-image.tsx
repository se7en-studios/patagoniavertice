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
            "linear-gradient(135deg, #070A10 0%, #0C121E 60%, #121A2B 100%)",
          color: "#F4EFE6",
          border: "2px solid rgba(201,168,92,0.35)",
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
                background: "#DFC27D",
                display: "flex",
              }}
            />
            <div
              style={{
                display: "flex",
                fontSize: 18,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: "#DFC27D",
                fontWeight: 500,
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
              color: "#F4EFE6",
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
              color: "#DFC27D",
              marginTop: 14,
            }}
          >
            {siteTagline}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 23,
              color: "rgba(244,239,230,0.74)",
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
            background: "#F4EFE6",
            border: "3px solid #C9A85C",
            boxShadow: "0 25px 60px rgba(0,0,0,0.55)",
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
