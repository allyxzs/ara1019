# ARA 1019 · Laboratório de Clima Urbano

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![ARA 1019 em ação](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo do ARA 1019" width="120">

**Plante árvores, clareie telhados, abra o solo — veja o dia da cidade esfriar.**

Um laboratório local e privado de cenários e experimentos de clima
urbano: mova três alavancas — arborização, albedo das superfícies e solo
permeável — e veja as 24 temperaturas horárias do seu cenário contra uma
base urbana de referência fixa, com pico, média diária e delta. Tudo roda
na sua máquina; nada sai dela.

![Painel do ARA 1019](assets/print.png)

## O que faz

- Simula 24 temperaturas horárias a partir de um cenário
  `{canopy_pct, albedo, permeable_pct, base_temp_c}` com um modelo
  documentado e determinístico (coeficientes explícitos, abaixo).
- Compara cada hora com uma base urbana de referência fixa
  (arborização 10%, albedo 0,15, solo permeável 10%) na mesma
  temperatura base, então o delta é só o efeito das três alavancas.
- Informa temperatura de pico e hora, média diária, delta no pico e
  delta médio, com um veredito direto: mais fresco, parecido ou mais
  quente.
- Painel web como maquete urbana escura com acento roxo: sliders de
  arborização/albedo/permeável/temperatura base movendo uma curva SVG
  de temperatura ao vivo (cenário × base).
- Interface totalmente trilíngue — inglês (padrão), português e
  espanhol — com seletor EN/PT/ES visível e preferência salva em
  `localStorage`. A CLI também aceita `--lang en|pt|es`.

## O modelo (simplificado e documentado)

```
T(h) = base_temp_c + 6,0 · sin(2π·(h − 9)/24)          onda diurna, pico às 15h
       − 0,045 · canopy_pct    · (0,60 + 0,40 · sun(h)) sombra + evapotranspiração
       − 6,0   · (albedo − 0,15) · (0,35 + 0,65 · sun(h)) superfícies reflexivas
       − 0,025 · permeable_pct · (0,70 + 0,30 · sun(h)) solo permeável/evaporativo
sun(h) = max(0, sin(π·(h − 6)/12))                      fator de luz do dia, 6h–18h
```

Os fatores noturnos modelam o calor armazenado que nunca foi absorvido
(albedo) e o resfriamento que persiste após o pôr do sol (arborização,
solo). Como o resfriamento diminui ao longo da tarde, o pico do cenário
pode atrasar em relação ao pico da base — inércia térmica, visível na demo.

## Saída real da demo

`./bin/ara1019 demo --lang pt` (cenário fixo offline: arborização 45%,
albedo 0,45, permeável 35%, base 28 °C):

```
ARA 1019 · Laboratório de Clima Urbano — demo
Cenário: arborização 45% · albedo 0.45 · solo permeável 35% · temperatura base 28 °C
Base de referência: arborização 10% · albedo 0.15 · solo permeável 10%

hora  Cenário °C  Base de referência °C  delta °C
00:00     21.30       23.31    -2.01
...
12:00     27.54       31.54    -4.00
15:00     29.96       33.37    -3.42
16:00     30.22       33.22    -3.01
...
23:00     22.54       24.56    -2.01

Pico: 30.22 °C às 16:00 (Base de referência 33.37 °C, delta -3.15 °C)
Média diária: 24.83 °C (Base de referência 27.47 °C, delta -2.64 °C)
Modelo simplificado de laboratório — não é previsão meteorológica.
```

![Gráfico de temperatura gerado pelo próprio código](assets/grafico.svg)

## Como rodar

Requer Node.js 22+ (type stripping nativo de TypeScript). Zero
dependências, nada para instalar.

```sh
./bin/ara1019 demo                              # demo offline determinística
./bin/ara1019 demo --lang pt                    # demo em português (en|pt|es)
./bin/ara1019 demo --json                       # demo em JSON
./bin/ara1019 simulate exemplo/cenario.json     # simula seu arquivo de cenário
./bin/ara1019 grafico                           # imprime o gráfico SVG (ou: grafico saida.svg)
./bin/ara1019 serve                             # laboratório web em http://127.0.0.1:10190/
./bin/ara1019 --version
```

Um arquivo de cenário é JSON simples, ex. `exemplo/cenario.json`:

```json
{"canopy_pct": 45, "albedo": 0.45, "permeable_pct": 35, "base_temp_c": 28}
```

Faixas: `canopy_pct` e `permeable_pct` 0–100, `albedo` 0–1,
`base_temp_c` −20–50. Cenários inválidos falham com erro claro.

## API

O servidor escuta só em `127.0.0.1:10190`.

| Rota | Descrição |
|---|---|
| `GET /` | Painel trilíngue (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1019","porta":10190}` |
| `GET /api/demo` | Simulação da demo em JSON (24 horas, pico, média, deltas) |
| `POST /api/simulate` | Corpo: JSON do cenário → JSON da simulação; `400` se inválido |

## Testes

```sh
make test    # node --test tests/*.test.ts
make check   # testes + diff do gráfico determinístico + demo + simulate no exemplo
```

Os testes cobrem o núcleo do modelo (alavancas, delta zero na base,
fator de luz do dia, validação), a API e a página, a CLI e o contrato
trilíngue (mesmas chaves i18n em en/pt/es, três READMEs linkados).

## Privacidade

Local e privado por desenho: o servidor escuta só em `127.0.0.1`, sem
requisições externas, sem CDN, sem telemetria e sem dependências. Seus
cenários nunca saem da sua máquina. O único dado guardado é a preferência
de idioma no `localStorage` do navegador.

## Limites honestos

Este é um **modelo simplificado de laboratório para comparar cenários** —
uma caixa de areia com coeficientes explícitos e intencionalmente
simples. **Não é previsão meteorológica**, não usa dados meteorológicos
reais e não substitui órgãos oficiais de meteorologia nem estudos
profissionais de clima urbano. Use para criar intuição sobre arborização,
albedo e solo permeável, não para prever a temperatura de amanhã.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
