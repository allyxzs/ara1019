import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let server: Server;
let base: string;

before(async () => {
  server = criarServidor();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  base = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
});
after(() => server.close());

test("GET /api/health identifies agent and port", async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, agente: "ara1019", porta: 10190 });
});

test("GET /api/demo returns 24 hours and the -3.15 °C peak delta", async () => {
  const data = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(data.ok, true);
  assert.equal(data.hours.length, 24);
  assert.equal(data.delta_peak_c, -3.15);
});

test("POST /api/simulate simulates and validates", async () => {
  const ok = await fetch(`${base}/api/simulate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ canopy_pct: 80, albedo: 0.6, permeable_pct: 50, base_temp_c: 32 }),
  });
  assert.equal(ok.status, 200);
  const data = await ok.json();
  assert.ok(data.delta_peak_c < -3.15);
  assert.equal(data.verdict, "cooler");

  const bad = await fetch(`${base}/api/simulate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ canopy_pct: 999 }),
  });
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).ok, false);
});

test("page is trilingual with selector, localStorage and sliders", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /<html lang="en">/);
  for (const lang of ["en", "pt", "es"]) assert.match(html, new RegExp(`data-lang="${lang}"`));
  assert.match(html, /localStorage/);
  assert.match(html, /ara1019-lang/);
  assert.match(html, /Urban Climate Lab/);
  assert.match(html, /Laboratório de Clima Urbano/);
  assert.match(html, /Laboratorio de Clima Urbano/);
  assert.match(html, /type="range"/);
  assert.match(html, /\/api\/simulate/);
  assert.match(html, /flex-wrap/);
  assert.match(html, /minmax/);
});

test("unknown routes 404 and wrong methods 405", async () => {
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  assert.equal((await fetch(`${base}/api/simulate`)).status, 405);
});
