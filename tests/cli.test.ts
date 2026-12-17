import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const bin = new URL("../bin/ara1019", import.meta.url).pathname;
const run = (...args: string[]): string =>
  execFileSync(bin, args, { encoding: "utf8" });

test("--version and help", () => {
  assert.match(run("--version"), /ara1019 1\.0\.0/);
  assert.match(run("help"), /simulate exemplo\/cenario\.json/);
});

test("demo is deterministic and trilingual via --lang", () => {
  assert.equal(run("demo"), run("demo"));
  assert.match(run("demo"), /Peak: 30\.22 °C/);
  assert.match(run("demo", "--lang", "pt"), /Pico: 30\.22 °C/);
  assert.match(run("demo", "--lang", "es"), /Laboratorio de Clima Urbano/);
  const json = JSON.parse(run("demo", "--json"));
  assert.equal(json.delta_peak_c, -3.15);
});

test("simulate reads the example scenario file", () => {
  const file = new URL("../exemplo/cenario.json", import.meta.url).pathname;
  assert.match(run("simulate", file), /30\.22/);
  assert.throws(() => run("simulate", "/nonexistent.json"));
  assert.throws(() => run("demo", "--lang", "fr"));
});

test("grafico prints a deterministic SVG to stdout", () => {
  const svg = run("grafico");
  assert.match(svg, /^<svg/);
  assert.equal(svg, run("grafico"));
});
