// clima.ts — deterministic core of ARA 1019 Urban Climate Lab.
//
// Simplified laboratory model (NOT a weather forecast). For each hour
// h in 0..23 the air temperature is:
//
//   T(h) = base_temp_c + 6.0 * sin(2*pi*(h - 9) / 24)      diurnal wave,
//                                                            peak at 15:00
//          - 0.045 * canopy_pct    * (0.60 + 0.40 * sun(h)) tree shade +
//                                                            evapotranspiration
//          - 6.0   * (albedo - 0.15) * (0.35 + 0.65 * sun(h))
//                                                            reflective
//                                                            surfaces (the
//                                                            0.35 is heat
//                                                            not stored)
//          - 0.025 * permeable_pct * (0.70 + 0.30 * sun(h)) permeable /
//                                                            evaporative soil
//   sun(h) = max(0, sin(pi * (h - 6) / 12))   daylight factor, 06:00–18:00
//
// Every scenario is compared against a fixed reference urban baseline
// (canopy 10%, albedo 0.15, permeable 10%) at the same base_temp_c, so
// delta_c is purely the effect of the three levers. Coefficients are
// explicit, documented and intentionally simple: this is a sandbox for
// comparing scenarios, not a meteorological model.

export interface ScenarioInput {
  canopy_pct: number;
  albedo: number;
  permeable_pct: number;
  base_temp_c: number;
}

export interface HourPoint {
  hour: number;
  scenario_c: number;
  baseline_c: number;
  delta_c: number;
}

export interface SimulationResult {
  input: ScenarioInput;
  baseline: { canopy_pct: number; albedo: number; permeable_pct: number };
  hours: HourPoint[];
  peak_scenario_c: number;
  peak_baseline_c: number;
  peak_hour: number;
  mean_scenario_c: number;
  mean_baseline_c: number;
  delta_peak_c: number;
  delta_mean_c: number;
  verdict: "cooler" | "similar" | "hotter";
}

export const BASELINE = { canopy_pct: 10, albedo: 0.15, permeable_pct: 10 };

export const COEFFICIENTS = {
  diurnal_amplitude_c: 6.0,
  canopy_c_per_pct: 0.045,
  canopy_night_factor: 0.6,
  albedo_c_per_unit: 6.0,
  albedo_reference: 0.15,
  albedo_night_factor: 0.35,
  permeable_c_per_pct: 0.025,
  permeable_night_factor: 0.7,
};

export class ClimateError extends Error {}

const round2 = (n: number): number => Math.round(n * 100) / 100;

function check(name: string, value: unknown, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ClimateError(`${name} must be a finite number`);
  }
  if (value < min || value > max) {
    throw new ClimateError(`${name} must be between ${min} and ${max}`);
  }
  return value;
}

export function validateScenario(raw: unknown): ScenarioInput {
  if (typeof raw !== "object" || raw === null) {
    throw new ClimateError("scenario must be a JSON object");
  }
  const r = raw as Record<string, unknown>;
  return {
    canopy_pct: check("canopy_pct", r.canopy_pct, 0, 100),
    albedo: check("albedo", r.albedo, 0, 1),
    permeable_pct: check("permeable_pct", r.permeable_pct, 0, 100),
    base_temp_c: check("base_temp_c", r.base_temp_c, -20, 50),
  };
}

export function sunFactor(hour: number): number {
  return Math.max(0, Math.sin((Math.PI * (hour - 6)) / 12));
}

export function temperatureAt(
  hour: number,
  canopy_pct: number,
  albedo: number,
  permeable_pct: number,
  base_temp_c: number,
): number {
  const c = COEFFICIENTS;
  const sun = sunFactor(hour);
  const diurnal = c.diurnal_amplitude_c * Math.sin((2 * Math.PI * (hour - 9)) / 24);
  const canopy = c.canopy_c_per_pct * canopy_pct *
    (c.canopy_night_factor + (1 - c.canopy_night_factor) * sun);
  const reflective = c.albedo_c_per_unit * (albedo - c.albedo_reference) *
    (c.albedo_night_factor + (1 - c.albedo_night_factor) * sun);
  const permeable = c.permeable_c_per_pct * permeable_pct *
    (c.permeable_night_factor + (1 - c.permeable_night_factor) * sun);
  return base_temp_c + diurnal - canopy - reflective - permeable;
}

export function simulate(raw: unknown): SimulationResult {
  const input = validateScenario(raw);
  const hours: HourPoint[] = [];
  for (let hour = 0; hour < 24; hour++) {
    const scenario = temperatureAt(
      hour, input.canopy_pct, input.albedo, input.permeable_pct, input.base_temp_c,
    );
    const baseline = temperatureAt(
      hour, BASELINE.canopy_pct, BASELINE.albedo, BASELINE.permeable_pct, input.base_temp_c,
    );
    hours.push({
      hour,
      scenario_c: round2(scenario),
      baseline_c: round2(baseline),
      delta_c: round2(scenario - baseline),
    });
  }
  const peak = hours.reduce((a, b) => (b.scenario_c > a.scenario_c ? b : a));
  const peakBase = Math.max(...hours.map((h) => h.baseline_c));
  const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
  const meanScenario = mean(hours.map((h) => h.scenario_c));
  const meanBaseline = mean(hours.map((h) => h.baseline_c));
  const deltaPeak = round2(peak.scenario_c - peakBase);
  return {
    input,
    baseline: { ...BASELINE },
    hours,
    peak_scenario_c: peak.scenario_c,
    peak_baseline_c: peakBase,
    peak_hour: peak.hour,
    mean_scenario_c: round2(meanScenario),
    mean_baseline_c: round2(meanBaseline),
    delta_peak_c: deltaPeak,
    delta_mean_c: round2(meanScenario - meanBaseline),
    verdict: deltaPeak <= -0.5 ? "cooler" : deltaPeak >= 0.5 ? "hotter" : "similar",
  };
}
