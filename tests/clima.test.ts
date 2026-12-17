import { test } from "node:test";
import assert from "node:assert/strict";
import { simulate, sunFactor, temperatureAt, BASELINE, ClimateError } from "../src/clima.ts";
import { runDemo, demoReport } from "../src/demo.ts";
import { generateChart } from "../src/grafico.ts";

test("demo scenario cools the peak by 3.15 °C vs baseline", () => {
  const r = runDemo();
  assert.equal(r.hours.length, 24);
  assert.equal(r.peak_hour, 16); // thermal lag
  assert.equal(r.peak_baseline_c, 33.37);
  assert.equal(r.peak_scenario_c, 30.22);
  assert.equal(r.delta_peak_c, -3.15);
  assert.ok(r.delta_mean_c < 0 && r.delta_mean_c > r.delta_peak_c);
  assert.equal(r.verdict, "cooler");
});

test("baseline scenario has zero delta all day", () => {
  const r = simulate({ ...BASELINE, base_temp_c: 25 });
  assert.ok(r.hours.every((h) => h.delta_c === 0));
  assert.equal(r.delta_peak_c, 0);
  assert.equal(r.verdict, "similar");
});

test("each lever cools: canopy, albedo and permeable soil", () => {
  const base = { canopy_pct: 10, albedo: 0.15, permeable_pct: 10, base_temp_c: 30 };
  assert.ok(simulate({ ...base, canopy_pct: 60 }).delta_peak_c < 0);
  assert.ok(simulate({ ...base, albedo: 0.7 }).delta_peak_c < 0);
  assert.ok(simulate({ ...base, permeable_pct: 60 }).delta_peak_c < 0);
  assert.ok(simulate({ ...base, canopy_pct: 0, albedo: 0.05 }).delta_peak_c > 0);
});

test("albedo acts strongest in daylight; sun factor peaks at noon", () => {
  assert.equal(sunFactor(0), 0);
  assert.equal(sunFactor(12), 1);
  const gain = (hour: number) =>
    temperatureAt(hour, 10, 0.1, 10, 28) - temperatureAt(hour, 10, 0.9, 10, 28);
  assert.ok(gain(12) > gain(2) && gain(2) > 0); // stored-heat effect at night
});

test("diurnal wave peaks at 15:00 and troughs at 03:00", () => {
  const r = simulate({ canopy_pct: 0, albedo: 0.15, permeable_pct: 0, base_temp_c: 20 });
  assert.equal(r.peak_hour, 15);
  const coldest = r.hours.reduce((a, b) => (b.scenario_c < a.scenario_c ? b : a));
  assert.equal(coldest.hour, 3);
});

test("invalid scenarios are rejected with clear errors", () => {
  assert.throws(() => simulate(null), ClimateError);
  assert.throws(() => simulate({ canopy_pct: 120, albedo: 0.4, permeable_pct: 10, base_temp_c: 28 }), /canopy_pct/);
  assert.throws(() => simulate({ canopy_pct: 10, albedo: 2, permeable_pct: 10, base_temp_c: 28 }), /albedo/);
  assert.throws(() => simulate({ canopy_pct: 10, albedo: 0.4, permeable_pct: -1, base_temp_c: 28 }), /permeable_pct/);
  assert.throws(() => simulate({ canopy_pct: 10, albedo: 0.4, permeable_pct: 10, base_temp_c: "hot" }), /base_temp_c/);
});

test("simulation is deterministic and chart is stable", () => {
  assert.deepEqual(runDemo(), runDemo());
  const svg = generateChart();
  assert.equal(svg, generateChart());
  assert.match(svg, /<svg/);
  assert.match(svg, /peak 30\.22 °C/);
});

test("demo report speaks en, pt and es", () => {
  const r = runDemo();
  assert.match(demoReport(r, "en"), /Urban Climate Lab/);
  assert.match(demoReport(r, "pt"), /Laboratório de Clima Urbano/);
  assert.match(demoReport(r, "es"), /Laboratorio de Clima Urbano/);
  assert.match(demoReport(r, "en"), /-3\.15/);
});
