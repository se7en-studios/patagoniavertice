// node tests/unit/crm-plan.mjs (Node 23.5+) — carga del plan y validación contra un Firestore en memoria
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import ts from "typescript";

const docs = new Map(); // "coleccion/id" -> datos
const doc = (path) => ({ path, get: async () => ({ exists: docs.has(path), data: () => docs.get(path) }) });
globalThis.fakeDb = {
  collection: (c) => ({
    doc: (id) => doc(`${c}/${id}`),
    get: async () => ({
      docs: [...docs].filter(([p]) => p.startsWith(`${c}/`)).map(([p, v]) => ({ id: p.slice(c.length + 1), data: () => v })),
    }),
  }),
  batch: () => {
    const ops = [];
    return {
      set: (r, v) => ops.push(() => docs.set(r.path, v)),
      delete: (r) => ops.push(() => docs.delete(r.path)),
      commit: async () => ops.forEach((op) => op()),
    };
  },
};

registerHooks({
  resolve: (spec, ctx, next) =>
    spec === "@/lib/firebase"
      ? { url: "data:text/javascript,export const getDb = () => globalThis.fakeDb;", shortCircuit: true }
      : spec.startsWith("@/")
        ? { url: new URL(`../../src/${spec.slice(2)}.ts`, import.meta.url).href, shortCircuit: true }
        : next(spec, ctx),
  load: (url, ctx, next) =>
    url.endsWith(".ts")
      ? {
          format: "module",
          shortCircuit: true,
          source: ts.transpileModule(readFileSync(new URL(url), "utf8"), {
            compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
          }).outputText,
        }
      : next(url, ctx),
});

const { cargarPlanEnero, writeCRMStore, readCRMStore } = await import("@/lib/crm-server-sync");
const { crmPayloadSchema } = await import("@/lib/admin-schemas");

const visita = { id: "ev-web-1", tipo: "visita", fecha: "", created_at: "2026-12-01T00:00:00.000Z" };
docs.set("crm_eventos/ev-web-1", visita);
docs.set("crm_clientes/c1", { id: "c1", nombre: "Real" });

let store = await cargarPlanEnero();
assert.equal(store.eventos.filter((e) => e.tipo === "contenido").length, 26);
assert.deepEqual(docs.get("crm_eventos/ev-web-1"), visita);
assert.deepEqual(store.clientes, [{ id: "c1", nombre: "Real" }]);

// repetir no duplica ni pisa una edición
const id = "cont-2027-01-01-historia";
docs.set(`crm_eventos/${id}`, { ...docs.get(`crm_eventos/${id}`), titulo: "Editado" });
await cargarPlanEnero();
assert.equal(docs.size, 29); // visita, cliente, 26 piezas y crm_meta/leads
assert.equal(docs.get(`crm_eventos/${id}`).titulo, "Editado");

// reloj del navegador adelantado: el servidor fija created_at y el borrado funciona
store = await readCRMStore();
const manual = { ...store.eventos.find((e) => e.id === id), id: "ev-2", created_at: "2099-01-01T00:00:00.000Z" };
await writeCRMStore({ ...store, eventos: [...store.eventos, manual] }, new Date().toISOString());
assert.ok(docs.get("crm_eventos/ev-2").created_at < "2099");
store = await readCRMStore();
await writeCRMStore({ ...store, eventos: store.eventos.filter((e) => e.id !== "ev-2") }, new Date().toISOString());
assert.ok(!docs.has("crm_eventos/ev-2"));

// validación: datos viejos raros pasan, publicaciones mal formadas no
const ok = (eventos) => crmPayloadSchema.safeParse({ clientes: [], tareas: [], eventos }).success;
assert.ok(ok((await readCRMStore()).eventos));
for (const malo of [{ formato: "video" }, { formato: undefined }, { fecha: "2027-02-30" }, { hora_inicio: "25:00" }, { titulo: " " }, { id: "a/b" }]) {
  assert.ok(!ok([{ ...manual, ...malo }]), JSON.stringify(malo));
}

// `since` decide borrados: sólo una fecha ISO
const conSince = (since) => crmPayloadSchema.safeParse({ clientes: [], tareas: [], eventos: [], since }).success;
assert.ok(conSince(undefined) && conSince(new Date().toISOString()));
assert.ok(!conSince("zzz") && !conSince(5));

// base vacía: se siembra el ejemplo que ya se veía en pantalla, más el plan
docs.clear();
await cargarPlanEnero();
assert.equal([...docs.keys()].filter((k) => k.startsWith("crm_eventos/cont-")).length, 26);
assert.ok(docs.has("crm_eventos/ev-1"));
console.log("crm: carga del plan y validación OK");
