# ARA 1019 · Laboratorio de Clima Urbano

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![ARA 1019 en acción](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo de ARA 1019" width="120">

**Planta árboles, aclara tejados, abre el suelo: mira cómo se enfría el día de la ciudad.**

Un laboratorio local y privado de escenarios y experimentos de clima
urbano: mueve tres palancas — arbolado, albedo de las superficies y suelo
permeable — y mira las 24 temperaturas por hora de tu escenario frente a
una base urbana de referencia fija, con pico, media diaria y delta. Todo
funciona en tu máquina; nada sale de ella.

![Panel de ARA 1019](assets/print.png)

## Qué hace

- Simula 24 temperaturas por hora desde un escenario
  `{canopy_pct, albedo, permeable_pct, base_temp_c}` con un modelo
  documentado y determinístico (coeficientes explícitos, abajo).
- Compara cada hora con una base urbana de referencia fija
  (arbolado 10 %, albedo 0,15, suelo permeable 10 %) con la misma
  temperatura base, así el delta es solo el efecto de las tres palancas.
- Informa temperatura pico y su hora, media diaria, delta en el pico y
  delta medio, con un veredicto directo: más fresco, parecido o más
  cálido.
- Panel web como maqueta urbana oscura con acento morado: controles de
  arbolado/albedo/permeable/temperatura base que mueven una curva SVG
  de temperatura en vivo (escenario frente a base).
- Interfaz totalmente trilingüe — inglés (predeterminado), portugués y
  español — con selector EN/PT/ES visible y preferencia guardada en
  `localStorage`. La CLI también acepta `--lang en|pt|es`.

## El modelo (simplificado y documentado)

```
T(h) = base_temp_c + 6,0 · sin(2π·(h − 9)/24)          onda diurna, pico a las 15 h
       − 0,045 · canopy_pct    · (0,60 + 0,40 · sun(h)) sombra + evapotranspiración
       − 6,0   · (albedo − 0,15) · (0,35 + 0,65 · sun(h)) superficies reflectantes
       − 0,025 · permeable_pct · (0,70 + 0,30 · sun(h)) suelo permeable/evaporativo
sun(h) = max(0, sin(π·(h − 6)/12))                      factor de luz diurna, 6–18 h
```

Los factores nocturnos modelan el calor almacenado que nunca se absorbió
(albedo) y el enfriamiento que persiste tras la puesta de sol (arbolado,
suelo). Como el enfriamiento disminuye durante la tarde, el pico del
escenario puede retrasarse frente al pico de la base: inercia térmica,
visible en la demo.

## Salida real de la demo

`./bin/ara1019 demo --lang es` (escenario fijo sin conexión: arbolado
45 %, albedo 0,45, permeable 35 %, base 28 °C):

```
ARA 1019 · Laboratorio de Clima Urbano — demo
Escenario: arbolado 45% · albedo 0.45 · suelo permeable 35% · temperatura base 28 °C
Base de referencia: arbolado 10% · albedo 0.15 · suelo permeable 10%

hora  Escenario °C  Base de referencia °C  delta °C
00:00     21.30       23.31    -2.01
...
12:00     27.54       31.54    -4.00
15:00     29.96       33.37    -3.42
16:00     30.22       33.22    -3.01
...
23:00     22.54       24.56    -2.01

Pico: 30.22 °C a las 16:00 (Base de referencia 33.37 °C, delta -3.15 °C)
Media diaria: 24.83 °C (Base de referencia 27.47 °C, delta -2.64 °C)
Modelo simplificado de laboratorio — no es un pronóstico meteorológico.
```

![Gráfico de temperatura generado por el propio código](assets/grafico.svg)

## Cómo ejecutar

Requiere Node.js 22+ (type stripping nativo de TypeScript). Cero
dependencias, nada que instalar.

```sh
./bin/ara1019 demo                              # demo determinística sin conexión
./bin/ara1019 demo --lang es                    # demo en español (en|pt|es)
./bin/ara1019 demo --json                       # demo en JSON
./bin/ara1019 simulate exemplo/cenario.json     # simula tu archivo de escenario
./bin/ara1019 grafico                           # imprime el gráfico SVG (o: grafico salida.svg)
./bin/ara1019 serve                             # laboratorio web en http://127.0.0.1:10190/
./bin/ara1019 --version
```

Un archivo de escenario es JSON simple, p. ej. `exemplo/cenario.json`:

```json
{"canopy_pct": 45, "albedo": 0.45, "permeable_pct": 35, "base_temp_c": 28}
```

Rangos: `canopy_pct` y `permeable_pct` 0–100, `albedo` 0–1,
`base_temp_c` −20–50. Los escenarios inválidos fallan con un error claro.

## API

El servidor escucha solo en `127.0.0.1:10190`.

| Ruta | Descripción |
|---|---|
| `GET /` | Panel trilingüe (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1019","porta":10190}` |
| `GET /api/demo` | Simulación de la demo en JSON (24 horas, pico, media, deltas) |
| `POST /api/simulate` | Cuerpo: JSON del escenario → JSON de la simulación; `400` si es inválido |

## Pruebas

```sh
make test    # node --test tests/*.test.ts
make check   # pruebas + diff del gráfico determinístico + demo + simulate en el ejemplo
```

Las pruebas cubren el núcleo del modelo (palancas, delta cero en la
base, factor de luz diurna, validación), la API y la página, la CLI y el
contrato trilingüe (mismas claves i18n en en/pt/es, tres READMEs
enlazados).

## Privacidad

Local y privado por diseño: el servidor escucha solo en `127.0.0.1`, sin
peticiones externas, sin CDN, sin telemetría y sin dependencias. Tus
escenarios nunca salen de tu máquina. El único dato guardado es la
preferencia de idioma en el `localStorage` del navegador.

## Límites honestos

Este es un **modelo simplificado de laboratorio para comparar
escenarios**: una caja de arena con coeficientes explícitos e
intencionadamente simples. **No es un pronóstico meteorológico**, no usa
datos meteorológicos reales y no sustituye a los servicios
meteorológicos oficiales ni a estudios profesionales de clima urbano.
Úsalo para crear intuición sobre arbolado, albedo y suelo permeable, no
para predecir la temperatura de mañana.

## Licencia

MIT — Copyright (c) 2026 allyxzs. Ver [LICENSE](LICENSE).
