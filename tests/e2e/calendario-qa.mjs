// Recorrido de publicaciones en /admin/calendario con la API del CRM simulada (no toca ninguna base).
// Node 23.6+ (lee el .ts del plan). Mismas variables que admin-qa.mjs.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { PLAN_ENERO_2027 } from "../../src/lib/plan-contenidos.ts";

const BASE = process.env.BASE_URL || "http://localhost:3002";
const PIN = process.env.ADMIN_MASTER_PIN || "ALTUM-QA-2026";
const SHOTS = process.env.SHOTS_DIR;
const created_at = "2026-12-30T12:00:00.000Z";

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
});
try {
  for (const [nombre, width, height] of [["compu", 1280, 800], ["celular", 390, 844], ["chico", 360, 740]]) {
    const visita = { id: "v1", titulo: "Visita de ejemplo", tipo: "visita", estado: "confirmado", fecha: "2027-01-05", hora_inicio: "11:00", cliente_nombre: "Cliente de ejemplo", created_at };
    let data = { clientes: [], tareas: [], eventos: [visita], leadsMeta: {} };
    let fallar = false;
    const json = (r, body, status = 200) => r.fulfill({ status, json: body });
    const ok = () => ({ success: true, data, serverTime: new Date().toISOString() });

    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    await ctx.request.post(`${BASE}/api/auth/login`, { data: { password: PIN } });
    await ctx.route("**/api/admin/crm", (r) => {
      if (r.request().method() === "GET") return json(r, ok());
      if (fallar) return json(r, { success: false }, 500);
      const { since, ...body } = r.request().postDataJSON();
      data = body;
      return json(r, ok());
    });
    await ctx.route("**/api/admin/crm/plan", (r) => {
      if (fallar) return json(r, { success: false }, 500);
      data = { ...data, eventos: [...data.eventos, ...PLAN_ENERO_2027.map((p) => ({ ...p, created_at }))] };
      return json(r, ok());
    });
    const page = await ctx.newPage();
    const errores = [];
    // shortcut: #418 (hidratación) sale de forma intermitente en todo el panel, también en Tareas y Clientes;
    // sacar el filtro cuando se arregle.
    page.on("pageerror", (e) => e.message.includes("#418") || errores.push(e.message));
    const foto = async (n) => {
      if (!SHOTS || !n) return;
      await page.mouse.move(0, 0);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/${n}.png` });
    };
    const piezas = () => data.eventos.filter((e) => e.tipo === "contenido");
    const aviso = page.locator("[role=alert]").filter({ hasText: /No se pudo/ });

    await page.goto(`${BASE}/admin/calendario`, { waitUntil: "networkidle" });
    const cargar = page.getByRole("button", { name: "Cargar plan de enero" });
    fallar = true;
    await cargar.click();
    await aviso.waitFor();
    fallar = false;
    await cargar.click();
    await page.getByRole("heading", { name: /Enero\s*2027/ }).waitFor();
    assert.equal(await cargar.count(), 0);
    assert.equal(await page.locator('button[aria-label*="Historia: "], button[aria-label*="Carrusel: "], button[aria-label*="Reel: "]').count(), 26);
    await page.evaluate(() => window.scrollTo(0, 0));
    await foto(nombre === "chico" ? null : `despues-${nombre}`);

    // detalle del día: hora, formato y texto; en celular la vista baja sola
    await page.locator('button[aria-label*=", 5 de enero"]').click();
    const nota = page.locator("article").filter({ hasText: "Tasación oficial: cómo se hace" });
    for (const t of ["19:00", "Carrusel", "Texto sugerido"]) await nota.getByText(t).first().waitFor();
    assert.equal(await nota.getByLabel("Exportar al calendario").count(), 0);
    if (width < 1024) assert.ok(await page.evaluate(() => window.scrollY > 200), "no bajó al detalle");
    await foto(nombre === "celular" ? "dia-con-publicacion-celular" : null);

    // publicada, con fallo de guardado y sin él
    fallar = true;
    await nota.getByRole("button", { name: "Publicado" }).click();
    await aviso.waitFor();
    fallar = false;
    await nota.getByRole("button", { name: "Programado" }).click();
    await nota.getByRole("button", { name: "Publicado" }).click();
    await page.waitForLoadState("networkidle");
    const id = "cont-2027-01-05-carrusel";
    assert.equal(piezas().find((e) => e.id === id).estado, "realizado");

    // editar: cambiar fecha, sin campos de agenda
    await nota.getByRole("button", { name: /^Editar/ }).click();
    await page.getByRole("heading", { name: "Editar publicación" }).waitFor();
    assert.equal(await page.getByText("Nombre del Cliente").count(), 0);
    await foto(nombre === "celular" ? "editar-publicacion-celular" : null);
    await page.locator('input[type="date"]').fill("2027-01-10");
    await page.getByRole("button", { name: "Guardar Cambios" }).click();
    await page.waitForLoadState("networkidle");
    assert.equal(piezas().find((e) => e.id === id).fecha, "2027-01-10");

    // persiste al recargar en un navegador sin copia local
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
    await page.getByLabel("Mes siguiente").click();
    await page.locator('button[aria-label*=" 10 de enero"]').click();
    await nota.getByText("Publicado").first().waitFor();

    // borrar y crear una nueva
    await nota.getByRole("button", { name: /^Borrar/ }).click();
    await page.waitForLoadState("networkidle");
    assert.equal(piezas().length, 25);
    await page.getByRole("button", { name: /^Publicaciones \(25\)/ }).click();
    await page.getByRole("button", { name: "Agendar acá" }).click();
    await page.getByRole("heading", { name: "Nueva publicación" }).waitFor();
    await page.locator('input[placeholder^="Ej: Visita"]').fill("Pieza nueva");
    await page.getByRole("button", { name: "Agregar", exact: true }).click();
    await page.waitForLoadState("networkidle");
    const nueva = piezas().find((e) => e.titulo === "Pieza nueva");
    assert.equal(nueva.formato, "carrusel");
    assert.ok(!("ubicacion" in nueva) && !("hora_fin" in nueva));

    // filtro: sólo publicaciones; la visita sigue igual
    assert.equal(await page.locator('button[aria-label*="Visita de ejemplo"]').count(), 0);
    assert.deepEqual(data.eventos.find((e) => e.id === "v1"), visita);

    // contadores: las publicaciones no cuentan como visitas
    await page.goto(`${BASE}/admin/analitica`, { waitUntil: "networkidle" });
    const tarjeta = page.getByText("Reuniones y recorridos coordinados").locator("..");
    assert.match(await tarjeta.innerText(), /\b1\b/);

    await page.goto(`${BASE}/admin/calendario`, { waitUntil: "networkidle" });
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(ancho <= 0, `desborde horizontal ${ancho}px`);
    assert.deepEqual(errores, []);
    console.log(`CALENDARIO QA OK: ${nombre} ${width}px`);
    await ctx.close();
  }
} finally {
  await browser.close();
}
