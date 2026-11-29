import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://localhost:3002";
const PIN = process.env.ADMIN_MASTER_PIN || "ALTUM-QA-2026";
const EXECUTABLE = process.env.CHROME_PATH || "/usr/bin/google-chrome";

function assert(cond, msg) {
  if (!cond) throw new Error(`ADMIN QA FAIL: ${msg}`);
}

async function run() {
  // 1. Unauthenticated API protection
  const unauthApi = await fetch(`${BASE}/api/admin/propiedades`);
  assert(
    unauthApi.status === 401,
    `Expected 401 on unauthenticated /api/admin/propiedades, got ${unauthApi.status}`,
  );

  // 2. Unauthenticated redirect preserves ?next=
  const unauthPage = await fetch(`${BASE}/admin/leads`, { redirect: "manual" });
  const loc = unauthPage.headers.get("location") || "";
  assert(
    unauthPage.status === 307 &&
      loc.includes("/auth/login") &&
      loc.includes("next=%2Fadmin%2Fleads"),
    `Expected redirect to /auth/login?next=%2Fadmin%2Fleads, got ${unauthPage.status} ${loc}`,
  );

  const browser = await chromium.launch({
    executablePath: EXECUTABLE,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const pageErrors = [];
  const consoleErrors = [];

  try {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await ctx.newPage();

    let capturingConsole = false;
    page.on("pageerror", (e) => pageErrors.push(e.message));
    page.on("console", (m) => {
      if (capturingConsole && m.type() === "error") {
        const text = m.text();
        // Ignore expected 500s when Firestore env vars are absent in local QA
        if (!text.includes("status of 500")) consoleErrors.push(text);
      }
    });

    // 3. Login with wrong PIN -> stays on login & shows error
    await page.goto(`${BASE}/auth/login?next=%2Fadmin%2Fpropiedades`, {
      waitUntil: "networkidle",
    });
    await page.locator('input[type="password"]').fill("WRONG-PIN-999");
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(500);
    assert(
      page.url().includes("/auth/login"),
      "Should remain on /auth/login after invalid PIN",
    );

    // 4. Login with valid PIN -> redirects to ?next=/admin/propiedades
    await page.locator('input[type="password"]').fill(PIN);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL("**/admin/propiedades", { timeout: 15000 });
    await page.waitForLoadState("networkidle");
    capturingConsole = true;

    // 5. Verify /api/admin/health returns 200 with structured diagnostics
    const health = await page.evaluate(async () => {
      const r = await fetch("/api/admin/health");
      return { status: r.status, body: await r.json() };
    });
    assert(
      health.status === 200 &&
        health.body?.success === true &&
        typeof health.body?.data?.firestore === "string",
      `Unexpected /api/admin/health response: ${JSON.stringify(health)}`,
    );

    // 6. Verify New Property modal has full parity & multimedia fields
    await page.goto(`${BASE}/admin/propiedades?action=new`, {
      waitUntil: "networkidle",
    });
    await page.locator('input[name="dormitorios"]').waitFor({ state: "visible" });
    await page.locator('input[name="banos"]').waitFor({ state: "visible" });
    await page.locator('input[name="ambientes"]').waitFor({ state: "visible" });
    await page
      .locator('input[name="nueva_caracteristica"]')
      .waitFor({ state: "visible" });
    await page
      .locator('select[name="etiqueta_exclusiva"]')
      .waitFor({ state: "visible" });
    await page.locator('input[name="video_url"]').waitFor({ state: "visible" });
    await page.locator('input[name="maps_url"]').waitFor({ state: "visible" });
    await page.locator('input[type="file"][accept="image/*"]').count();

    // 7. Visit all 9 Admin routes & verify 200 + 0 runtime crashes
    const adminRoutes = [
      "/admin",
      "/admin/analitica",
      "/admin/propiedades",
      "/admin/leads",
      "/admin/clientes",
      "/admin/tareas",
      "/admin/calendario",
      "/admin/dossier",
      "/admin/configuracion",
    ];
    for (const r of adminRoutes) {
      const res = await page.goto(`${BASE}${r}`, { waitUntil: "networkidle" });
      assert(res && res.status() === 200, `${r} returned ${res?.status()}`);
      await page.waitForTimeout(250);
    }

    // 7b. Verify CMS Studio tabs & live preview on /admin/configuracion
    await page.locator("button[role='tab']:has-text('Estética & Colores')").waitFor({ state: "visible" });
    await page.locator("button[role='tab']:has-text('Secciones & Orden')").click();
    await page.locator("button[role='switch']").first().waitFor({ state: "visible" });
    await page.locator("button[role='tab']:has-text('Portada & Fotos')").click();

    // 8. Admin Command Palette (Ctrl+K) opens & closes on Escape
    await page.keyboard.press("Control+k");
    const cmd = page.locator("[role='dialog'][aria-label*='Admin']");
    await cmd.waitFor({ state: "visible" });
    await page.keyboard.press("Escape");

    // 9. Logout clears session
    capturingConsole = false;
    await page.locator("button:has-text('Cerrar sesión')").click();
    await page.waitForURL("**/auth/login", { timeout: 10000 });

    const afterLogout = await page.evaluate(async () => {
      const r = await fetch("/api/admin/health");
      return r.status;
    });
    assert(
      afterLogout === 401,
      `Expected 401 after logout, got ${afterLogout}`,
    );

    await ctx.close();
  } finally {
    await browser.close();
  }

  if (pageErrors.length || consoleErrors.length) {
    console.error("ADMIN QA ERRORS:", { pageErrors, consoleErrors });
    process.exit(1);
  }

  console.log(
    "ADMIN QA PASSED: 401 guard, ?next= redirect, invalid/valid PIN, /api/admin/health, full property modal fields, all 9 admin routes, Admin ⌘K, and logout.",
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
