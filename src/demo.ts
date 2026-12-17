// demo.ts — fixed offline demo: a greener, brighter, more permeable
// district compared with the reference baseline. No clock, no network.
import { simulate } from "./clima.ts";
import type { SimulationResult } from "./clima.ts";

export const DEMO_SCENARIO = {
  canopy_pct: 45,
  albedo: 0.45,
  permeable_pct: 35,
  base_temp_c: 28,
};

export function runDemo(): SimulationResult {
  return simulate(DEMO_SCENARIO);
}

export type Lang = "en" | "pt" | "es";

const LABELS: Record<Lang, Record<string, string>> = {
  en: {
    title: "ARA 1019 · Urban Climate Lab — demo",
    scenario: "Scenario", baseline: "Reference baseline",
    canopy: "tree canopy", albedo: "albedo", permeable: "permeable soil",
    base: "base temperature", hour: "hour", delta: "delta",
    peak: "Peak", mean: "Daily mean", at: "at",
    note: "Simplified laboratory model — not a weather forecast.",
  },
  pt: {
    title: "ARA 1019 · Laboratório de Clima Urbano — demo",
    scenario: "Cenário", baseline: "Base de referência",
    canopy: "arborização", albedo: "albedo", permeable: "solo permeável",
    base: "temperatura base", hour: "hora", delta: "delta",
    peak: "Pico", mean: "Média diária", at: "às",
    note: "Modelo simplificado de laboratório — não é previsão meteorológica.",
  },
  es: {
    title: "ARA 1019 · Laboratorio de Clima Urbano — demo",
    scenario: "Escenario", baseline: "Base de referencia",
    canopy: "arbolado", albedo: "albedo", permeable: "suelo permeable",
    base: "temperatura base", hour: "hora", delta: "delta",
    peak: "Pico", mean: "Media diaria", at: "a las",
    note: "Modelo simplificado de laboratorio — no es un pronóstico meteorológico.",
  },
};

const fmt = (n: number): string => (n > 0 ? "+" : "") + n.toFixed(2);

export function demoReport(result: SimulationResult, lang: Lang = "en"): string {
  const t = LABELS[lang];
  const i = result.input;
  const lines = [
    t.title,
    `${t.scenario}: ${t.canopy} ${i.canopy_pct}% · ${t.albedo} ${i.albedo} · ` +
      `${t.permeable} ${i.permeable_pct}% · ${t.base} ${i.base_temp_c} °C`,
    `${t.baseline}: ${t.canopy} ${result.baseline.canopy_pct}% · ` +
      `${t.albedo} ${result.baseline.albedo} · ${t.permeable} ${result.baseline.permeable_pct}%`,
    "",
    `${t.hour}  ${t.scenario} °C  ${t.baseline} °C  ${t.delta} °C`,
  ];
  for (const h of result.hours) {
    lines.push(
      `${String(h.hour).padStart(2, "0")}:00  ${h.scenario_c.toFixed(2).padStart(8)}  ` +
        `${h.baseline_c.toFixed(2).padStart(10)}  ${fmt(h.delta_c).padStart(7)}`,
    );
  }
  lines.push(
    "",
    `${t.peak}: ${result.peak_scenario_c.toFixed(2)} °C ${t.at} ` +
      `${String(result.peak_hour).padStart(2, "0")}:00 (${t.baseline} ` +
      `${result.peak_baseline_c.toFixed(2)} °C, ${t.delta} ${fmt(result.delta_peak_c)} °C)`,
    `${t.mean}: ${result.mean_scenario_c.toFixed(2)} °C (${t.baseline} ` +
      `${result.mean_baseline_c.toFixed(2)} °C, ${t.delta} ${fmt(result.delta_mean_c)} °C)`,
    t.note,
  );
  return lines.join("\n");
}
