// servidor.ts — local HTTP only, 127.0.0.1:10190. No external network.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { simulate, ClimateError } from "./clima.ts";
import { runDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = 10190;
export const VERSAO = "1.0.0";
const LIMITE_CORPO = 64 * 1024;

function json(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
  });
  res.end(body);
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const parts: Buffer[] = [];
  let total = 0;
  for await (const part of req) {
    const buf = part as Buffer;
    total += buf.length;
    if (total > LIMITE_CORPO) throw new ClimateError("request body too large");
    parts.push(buf);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString("utf8"));
  } catch {
    throw new ClimateError("body is not valid JSON");
  }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const path = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    try {
      if (path === "/") {
        if (req.method !== "GET") return json(res, 405, { ok: false, error: "method not allowed" });
        const html = paginaHtml();
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }
      if (path === "/api/health") {
        if (req.method !== "GET") return json(res, 405, { ok: false, error: "method not allowed" });
        return json(res, 200, { ok: true, agente: "ara1019", porta: PORTA_PADRAO });
      }
      if (path === "/api/demo") {
        if (req.method !== "GET") return json(res, 405, { ok: false, error: "method not allowed" });
        return json(res, 200, { ok: true, ...runDemo() });
      }
      if (path === "/api/simulate") {
        if (req.method !== "POST") return json(res, 405, { ok: false, error: "method not allowed" });
        return json(res, 200, { ok: true, ...simulate(await readJson(req)) });
      }
      return json(res, 404, { ok: false, error: "not found" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "internal error";
      return json(res, err instanceof ClimateError ? 400 : 500, { ok: false, error: message });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const server = criarServidor();
  server.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 1019 · Urban Climate Lab at http://127.0.0.1:${porta}/`);
  });
  return server;
}
