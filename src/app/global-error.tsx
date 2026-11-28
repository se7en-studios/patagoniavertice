"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F7F4EE",
          color: "#161513",
          fontFamily: "Georgia, 'Times New Roman', serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: 560 }}>
          <p
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 11,
              letterSpacing: "0.32em",
              textTransform: "uppercase",
              color: "#9A783C",
            }}
          >
            ALTUM SCI · Servicios &amp; Consultoría Inmobiliaria
          </p>
          <h1 style={{ fontSize: 44, lineHeight: 1.05, fontWeight: 400 }}>
            El sitio tuvo un inconveniente inesperado.
          </h1>
          <p
            style={{
              fontFamily: "system-ui, sans-serif",
              fontSize: 15,
              lineHeight: 1.6,
              color: "#4E4A43",
            }}
          >
            Estamos trabajando para resolverlo. Podés reintentar en unos segundos.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              height: 48,
              padding: "0 28px",
              borderRadius: 999,
              border: 0,
              background: "#161513",
              color: "#F7F4EE",
              fontFamily: "system-ui, sans-serif",
              fontSize: 11,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Reintentar
          </button>
          {error.digest && (
            <p
              style={{
                marginTop: 32,
                fontFamily: "system-ui, sans-serif",
                fontSize: 10,
                letterSpacing: "0.24em",
                color: "#5E584F",
              }}
            >
              REF. {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
