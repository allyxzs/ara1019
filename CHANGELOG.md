# Changelog

## 1.0.0 — 2026-12-17

- Release of ARA 1019 Urban Climate Lab (Laboratório de Clima Urbano):
  urban climate scenarios and experiments, local and private, in
  TypeScript (Node 22+, stdlib only, zero dependencies).
- Deterministic 24-hour temperature simulation from
  `{canopy_pct, albedo, permeable_pct, base_temp_c}` with a documented
  simplified model (explicit coefficients), compared hour by hour
  against a fixed reference baseline (canopy 10%, albedo 0.15,
  permeable 10%): delta, peak and daily mean.
- Trilingual interface (English default, Portuguese, Spanish) with a
  visible EN/PT/ES selector and saved preference; READMEs in the
  three languages; CLI accepts `--lang en|pt|es`.
- Dark urban-maquette dashboard with purple accent: canopy/albedo/
  permeable sliders driving a live temperature curve. Server only on
  `127.0.0.1:10190`, JSON API (`/api/health`, `/api/demo`,
  `POST /api/simulate`).
- CLI with deterministic offline `demo`, `simulate`, `grafico`,
  `serve`, `--version` and `--help`.
- Honest limit: simplified laboratory model for comparing scenarios —
  not a weather forecast, no substitute for official meteorological
  services.
