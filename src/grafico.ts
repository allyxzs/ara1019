// grafico.ts — deterministic SVG chart of the demo curves, generated
// by this code itself (make check diffs it byte for byte).
import { runDemo } from "./demo.ts";

const W = 960, H = 540, L = 70, R = 30, T = 70, B = 60;

export function generateChart(): string {
  const r = runDemo();
  const all = r.hours.flatMap((h) => [h.scenario_c, h.baseline_c]);
  const lo = Math.floor(Math.min(...all) - 1);
  const hi = Math.ceil(Math.max(...all) + 1);
  const x = (hour: number): number => L + (hour / 23) * (W - L - R);
  const y = (temp: number): number => T + (1 - (temp - lo) / (hi - lo)) * (H - T - B);
  const line = (key: "scenario_c" | "baseline_c"): string =>
    r.hours.map((h) => `${x(h.hour).toFixed(1)},${y(h[key]).toFixed(1)}`).join(" ");
  const grid: string[] = [];
  for (let temp = lo; temp <= hi; temp += 2) {
    grid.push(
      `<line x1="${L}" y1="${y(temp).toFixed(1)}" x2="${W - R}" y2="${y(temp).toFixed(1)}" stroke="#2a2140"/>` +
      `<text x="${L - 10}" y="${(y(temp) + 4).toFixed(1)}" fill="#9d8fc7" font-size="13" text-anchor="end">${temp}°</text>`,
    );
  }
  for (let hour = 0; hour < 24; hour += 3) {
    grid.push(
      `<text x="${x(hour).toFixed(1)}" y="${H - B + 24}" fill="#9d8fc7" font-size="13" text-anchor="middle">${String(hour).padStart(2, "0")}:00</text>`,
    );
  }
  const peak = r.hours[r.peak_hour];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#120d24"/>
<text x="${L}" y="38" fill="#f2ecff" font-family="sans-serif" font-size="24" font-weight="bold">ARA 1019 · Urban Climate Lab</text>
<text x="${L}" y="60" fill="#9d8fc7" font-family="sans-serif" font-size="14">Hourly temperature: green scenario vs reference baseline (base 28 °C)</text>
<g font-family="sans-serif">${grid.join("\n")}</g>
<polyline points="${line("baseline_c")}" fill="none" stroke="#ff9f43" stroke-width="3" stroke-linejoin="round"/>
<polyline points="${line("scenario_c")}" fill="none" stroke="#a855f7" stroke-width="3.5" stroke-linejoin="round"/>
<circle cx="${x(peak.hour).toFixed(1)}" cy="${y(peak.scenario_c).toFixed(1)}" r="6" fill="#a855f7" stroke="#f2ecff" stroke-width="2"/>
<text x="${(x(peak.hour) + 12).toFixed(1)}" y="${(y(peak.scenario_c) - 10).toFixed(1)}" fill="#f2ecff" font-family="sans-serif" font-size="15">peak ${peak.scenario_c.toFixed(2)} °C</text>
<g font-family="sans-serif" font-size="14">
<rect x="${W - 330}" y="24" width="18" height="6" fill="#a855f7"/><text x="${W - 304}" y="31" fill="#f2ecff">scenario: canopy 45% · albedo 0.45 · permeable 35%</text>
<rect x="${W - 330}" y="48" width="18" height="6" fill="#ff9f43"/><text x="${W - 304}" y="55" fill="#f2ecff">baseline: canopy 10% · albedo 0.15 · permeable 10%</text>
</g>
<text x="${L}" y="${H - 14}" fill="#6f5fa8" font-family="sans-serif" font-size="12">Simplified laboratory model — not a weather forecast.</text>
</svg>
`;
}
