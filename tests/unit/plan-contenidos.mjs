// node tests/unit/plan-contenidos.mjs (Node 23+, lee el .ts directo)
import assert from "node:assert/strict";
import { PLAN_ENERO_2027 as plan } from "../../src/lib/plan-contenidos.ts";

assert.equal(plan.length, 26);
assert.equal(new Set(plan.map((p) => p.id)).size, 26);
const dias = { carrusel: [2, 4], historia: [1, 3, 5], reel: [6] };
for (const p of plan) {
  assert.match(p.fecha, /^2027-01-\d\d$/);
  assert.ok(dias[p.formato].includes(new Date(`${p.fecha}T12:00:00Z`).getUTCDay()), p.id);
  assert.ok(p.tipo === "contenido" && p.titulo && /^\d\d:00$/.test(p.hora_inicio), p.id);
}
const n = (f) => plan.filter((p) => p.formato === f).length;
assert.deepEqual([n("carrusel"), n("historia"), n("reel")], [8, 13, 5]);
console.log("plan de enero OK: 26 piezas (8 carruseles, 13 historias, 5 reels)");
