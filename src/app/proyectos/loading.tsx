export default function LoadingProyectos() {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando cartera"
      className="min-h-screen bg-[#F7F4EE] pt-36 pb-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="h-3 w-40 rounded-full bg-[#EAE3D6] altum-shimmer" />
        <div className="mt-6 h-14 w-full max-w-xl rounded-2xl bg-[#EAE3D6] altum-shimmer" />
        <div className="mt-4 h-4 w-full max-w-md rounded-full bg-[#EFEAE0] altum-shimmer" />

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-3xl border border-[#161513]/[0.08] bg-[#FCFBF8]"
            >
              <div className="aspect-[4/3] bg-[#EAE3D6] altum-shimmer" />
              <div className="space-y-3 p-6">
                <div className="h-3 w-24 rounded-full bg-[#EFEAE0] altum-shimmer" />
                <div className="h-6 w-3/4 rounded-xl bg-[#EAE3D6] altum-shimmer" />
                <div className="h-3 w-1/2 rounded-full bg-[#EFEAE0] altum-shimmer" />
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">Cargando propiedades…</span>
      </div>
    </section>
  );
}
