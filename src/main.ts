// main.ts — CLI of ARA 1019 Urban Climate Lab.
//   bin/ara1019 demo [--json] [--lang en|pt|es]
//   bin/ara1019 simulate exemplo/cenario.json [--json] [--lang en|pt|es]
//   bin/ara1019 grafico [file.svg]     (stdout when no file is given)
//   bin/ara1019 serve [--porta 10190]
//   bin/ara1019 --version
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { simulate, ClimateError } from "./clima.ts";
import { runDemo, demoReport } from "./demo.ts";
import type { Lang } from "./demo.ts";
import { generateChart } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const HELP = `ARA 1019 · Urban Climate Lab ${VERSAO}
Plant trees, brighten roofs, open the soil — watch the city's day cool down.

Simulates 24 hourly temperatures for an urban scenario
{canopy_pct, albedo, permeable_pct, base_temp_c} against a fixed
reference baseline (canopy 10%, albedo 0.15, permeable 10%), with a
documented simplified model. Local and private, zero dependencies.

Usage:
  ./bin/ara1019 demo                          offline deterministic demo
  ./bin/ara1019 demo --json                   the same demo as JSON
  ./bin/ara1019 demo --lang pt                demo in Portuguese (en|pt|es)
  ./bin/ara1019 simulate exemplo/cenario.json simulate a scenario file
  ./bin/ara1019 grafico                       print assets/grafico.svg
  ./bin/ara1019 grafico chart.svg             write the chart to a file
  ./bin/ara1019 serve                         web lab at http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara1019 --version                     version
  ./bin/ara1019 help                          this help

Simplified laboratory model — not a weather forecast.
`;

function option(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

function parseLang(args: string[]): Lang {
  const value = option(args, "--lang") ?? "en";
  if (value !== "en" && value !== "pt" && value !== "es") {
    throw new ClimateError("--lang must be en, pt or es");
  }
  return value;
}

export function executar(argv: string[]): number {
  const [command, ...args] = argv;
  try {
    switch (command) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(HELP);
        return 0;
      case "--version":
      case "-v":
      case "version":
        console.log(`ara1019 ${VERSAO}`);
        return 0;
      case "demo": {
        const result = runDemo();
        console.log(args.includes("--json")
          ? JSON.stringify(result, null, 2)
          : demoReport(result, parseLang(args)));
        return 0;
      }
      case "simulate": {
        const file = args.find((a) => !a.startsWith("--") && a !== option(args, "--lang"));
        if (!file) throw new ClimateError("usage: simulate <scenario.json>");
        let parsed: unknown;
        try {
          parsed = JSON.parse(readFileSync(file, "utf8"));
        } catch {
          throw new ClimateError(`cannot read scenario JSON: ${file}`);
        }
        const result = simulate(parsed);
        console.log(args.includes("--json")
          ? JSON.stringify(result, null, 2)
          : demoReport(result, parseLang(args)));
        return 0;
      }
      case "grafico": {
        const svg = generateChart();
        const file = args.find((a) => !a.startsWith("--"));
        if (file) writeFileSync(file, svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const porta = Number(option(args, "--porta") ?? PORTA_PADRAO);
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ClimateError("--porta must be a valid port number");
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`unknown command: ${command}\n\n${HELP}`);
        return 1;
    }
  } catch (err) {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
