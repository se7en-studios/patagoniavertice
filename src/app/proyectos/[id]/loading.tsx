export default function LoadingPropiedad() {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando propiedad"
      className="min-h-screen bg-[#F7F4EE] pt-32 pb-24"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="h-3 w-56 rounded-full bg-[#EAE3D6] altum-shimmer" />
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <div className="aspect-[16/10] rounded-3xl bg-[#EAE3D6] altum-shimmer lg:col-span-2" />
          <div className="hidden gap-4 lg:grid">
            <div className="rounded-3xl bg-[#EFEAE0] altum-shimmer" />
            <div className="rounded-3xl bg-[#EFEAE0] altum-shimmer" />
          </div>
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="h-12 w-3/4 rounded-2xl bg-[#EAE3D6] altum-shimmer" />
            <div className="h-4 w-full rounded-full bg-[#EFEAE0] altum-shimmer" />
            <div className="h-4 w-11/12 rounded-full bg-[#EFEAE0] altum-shimmer" />
            <div className="h-4 w-2/3 rounded-full bg-[#EFEAE0] altum-shimmer" />
          </div>
          <div className="h-72 rounded-3xl border border-[#161513]/[0.08] bg-[#FCFBF8]" />
        </div>
        <span className="sr-only">Cargando dossier de la propiedad…</span>
      </div>
    </section>
  );
}
