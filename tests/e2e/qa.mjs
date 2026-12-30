import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const EXECUTABLE = process.env.CHROME_PATH || "/usr/bin/google-chrome";

const ROUTES = [
  "/",
  "/proyectos",
  "/proyectos?zona=bariloche",
  "/tasaciones",
  "/servicios",
  "/nosotros",
  "/contacto",
  "/sumate",
  "/guias",
  "/en",
  "/propiedades-rio-negro",
  "/inmobiliaria-cipolletti",
  "/inmobiliaria-bariloche",
  "/inmobiliaria-general-roca",
  "/inmobiliaria-catriel",
  "/inmobiliaria-viedma-las-grutas",
];

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
}

async function run() {
  const browser = await chromium.launch({
    executablePath: EXECUTABLE,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
  });

  const failures = [];

  try {
    // 1. HTTP checks: 301 redirect, branded 404, OpenGraph PNG
    const redirectRes = await fetch(`${BASE}/inmobiliaria-cipoletti`, {
      redirect: "manual",
    });
    assert(
      [301, 308].includes(redirectRes.status) &&
        (redirectRes.headers.get("location") || "").includes(
          "/inmobiliaria-cipolletti",
        ),
      `Expected permanent redirect for /inmobiliaria-cipoletti, got ${redirectRes.status}`,
    );

    const notFoundRes = await fetch(`${BASE}/ruta-inexistente-altum`);
    const notFoundHtml = await notFoundRes.text();
    assert(
      notFoundRes.status === 404 &&
        notFoundHtml.includes("no figura") &&
        notFoundHtml.includes("ALTUM"),
      `Expected branded 404, got status ${notFoundRes.status}`,
    );

    const ogRes = await fetch(`${BASE}/opengraph-image`);
    assert(
      ogRes.status === 200 &&
        (ogRes.headers.get("content-type") || "").includes("image/png"),
      `Expected 200 image/png on /opengraph-image, got ${ogRes.status}`,
    );

    const manifestRes = await fetch(`${BASE}/manifest.webmanifest`);
    assert(
      manifestRes.status === 200,
      `Expected 200 on /manifest.webmanifest, got ${manifestRes.status}`,
    );

    // 2. Both reducedMotion modes on desktop 1440x900
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        reducedMotion,
      });
      const page = await ctx.newPage();
      const pageErrors = [];
      const consoleErrors = [];
      const failedRequests = [];

      page.on("pageerror", (e) => pageErrors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") consoleErrors.push(m.text());
      });
      page.on("response", (res) => {
        const status = res.status();
        const url = res.url();
        if (status >= 400 && !url.includes("ruta-inexistente")) {
          failedRequests.push(`${status} ${url}`);
        }
      });

      const subset =
        reducedMotion === "reduce"
          ? ["/", "/proyectos", "/contacto", "/inmobiliaria-bariloche"]
          : [
              ...ROUTES,
              "/guias/invertir-costa-atlantica-rio-negro-viedma-las-grutas",
              "/guias/chacras-propiedades-rurales-alto-valle-derecho-riego",
              "/guias/venta-confidencial-off-market-propiedades-rio-negro",
            ];

      for (const route of subset) {
        const res = await page.goto(`${BASE}${route}`, {
          waitUntil: "networkidle",
          timeout: 60000,
        });
        assert(
          res && res.status() === 200,
          `[${reducedMotion}] ${route} returned ${res?.status()}`,
        );
        await page.waitForTimeout(300);
        const h1Count = await page.locator("h1").count();
        assert(
          h1Count >= 1,
          `[${reducedMotion}] ${route} missing <h1>`,
        );
      }

      // Interactive smoke tests on "/"
      if (reducedMotion === "no-preference") {
        await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
        await page.waitForTimeout(500);

        // Skip to content link present
        assert(
          (await page.locator("a[href='#main-content']").count()) === 1,
          "Missing Skip-to-content link",
        );

        // EditorialSelect opens and closes on Escape
        const selectBtn = page.locator("button[aria-haspopup='listbox']").first();
        await selectBtn.click();
        await page.locator("[role='listbox']").waitFor({ state: "visible" });
        await page.keyboard.press("Escape");

        // CommandPalette opens via Ctrl+K, filters, and closes on Escape
        await page.keyboard.press("Control+k");
        const cmdDialog = page.locator("[role='dialog'][aria-label*='Buscador']");
        await cmdDialog.waitFor({ state: "visible" });
        await cmdDialog.locator("input").fill("Bariloche");
        assert(
          (await cmdDialog.locator("[role='option']").count()) >= 1,
          "CommandPalette did not match Bariloche",
        );
        await page.keyboard.press("Escape");

        // Mi Carpeta Privada drawer opens and closes
        await page
          .locator("button[aria-label*='Mi Carpeta Privada']")
          .first()
          .click();
        const carpetaDialog = page.locator(
          "[role='dialog'][aria-label='Mi Carpeta Privada']",
        );
        await carpetaDialog.waitFor({ state: "visible" });
        await page.keyboard.press("Escape");

        // Hoja de Ruta simulator switches tabs
        const venderTab = page.locator(
          "#sec-hoja-ruta button[role='tab']:has-text('Vender off-market')",
        );
        await venderTab.scrollIntoViewIfNeeded();
        await venderTab.click();
        assert(
          (await venderTab.getAttribute("aria-selected")) === "true",
          "Hoja de Ruta tab did not activate",
        );

        // FAQ accordion expands (index 0 starts open by default)
        const faqBtn = page.locator("#sec-faq button[aria-expanded]").nth(1);
        await faqBtn.scrollIntoViewIfNeeded();
        await faqBtn.click();
        assert(
          (await faqBtn.getAttribute("aria-expanded")) === "true",
          "FAQ accordion did not expand",
        );

        // Verify /contacto#agendar auto-activates Agenda Privada switch
        await page.goto(`${BASE}/contacto#agendar`, {
          waitUntil: "networkidle",
        });
        const agendaSwitch = page.locator("#agendar button[role='switch']");
        assert(
          (await agendaSwitch.getAttribute("aria-checked")) === "true",
          "Agenda Privada switch did not auto-enable on #agendar",
        );

        // Verify ?zona=bariloche preselects city when catalog has listings
        // Sin "networkidle": una precarga RSC de "/" puede quedar abierta y no dispara nunca.
        await page.goto(`${BASE}/proyectos?zona=bariloche`, {
          waitUntil: "load",
        });
        const citySelect = page.locator("#filtro-ciudad");
        if ((await citySelect.count()) > 0) {
          await page
            .waitForFunction(
              () => document.querySelector("#filtro-ciudad")?.value.toLowerCase().includes("bariloche"),
              null,
              { timeout: 10000 },
            )
            .catch(() => {});
          const cityVal = await citySelect.inputValue();
          assert(
            cityVal.toLowerCase().includes("bariloche"),
            `Expected Bariloche filter on /proyectos?zona=bariloche, got "${cityVal}"`,
          );
        }
      }

      if (pageErrors.length) {
        failures.push(
          `[${reducedMotion}] pageErrors: ${pageErrors.join(" | ")}`,
        );
      }
      if (consoleErrors.length) {
        failures.push(
          `[${reducedMotion}] consoleErrors: ${consoleErrors.join(" | ")}`,
        );
      }
      if (failedRequests.length) {
        failures.push(
          `[${reducedMotion}] failedRequests: ${failedRequests.join(" | ")}`,
        );
      }

      await ctx.close();
    }

    // 3. Mobile 390x844 overflow check
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const mobilePage = await mobileCtx.newPage();
    for (const route of [
      "/",
      "/proyectos",
      "/inmobiliaria-bariloche",
      "/sumate",
      "/contacto",
    ]) {
      await mobilePage.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
      await mobilePage.waitForTimeout(300);
      const overflow = await mobilePage.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      if (overflow > 2) {
        failures.push(`[mobile 390] horizontal overflow ${overflow}px on ${route}`);
      }
    }
    await mobileCtx.close();
  } finally {
    await browser.close();
  }

  if (failures.length) {
    console.error("QA FAILED:\n" + failures.map((f) => ` - ${f}`).join("\n"));
    process.exit(1);
  }
  console.log(
    `QA PASSED: ${ROUTES.length} routes, 301 redirect, branded 404, OG PNG, reduced-motion hydration, interactions, mobile overflow.`,
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
