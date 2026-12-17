import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { I18N, paginaHtml } from "../src/pagina.ts";

test("en/pt/es dictionaries have exactly the same keys", () => {
  const keys = (d: object) => Object.keys(d).sort();
  assert.deepEqual(keys(I18N.pt), keys(I18N.en));
  assert.deepEqual(keys(I18N.es), keys(I18N.en));
  for (const dict of Object.values(I18N)) {
    for (const value of Object.values(dict)) assert.ok(value.trim().length > 0);
  }
});

test("served page embeds all three dictionaries", () => {
  const html = paginaHtml();
  for (const dict of Object.values(I18N)) {
    assert.ok(html.includes(dict.title), dict.title);
    assert.ok(html.includes(dict.disclaimer.slice(0, 40)), dict.disclaimer);
  }
});

test("the three READMEs exist and link to each other", () => {
  const en = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const pt = readFileSync(new URL("../README.pt-BR.md", import.meta.url), "utf8");
  const es = readFileSync(new URL("../README.es.md", import.meta.url), "utf8");
  for (const readme of [en, pt, es]) {
    assert.match(readme, /README\.pt-BR\.md/);
    assert.match(readme, /README\.es\.md/);
    assert.match(readme, /assets\/demo\.gif/);
    assert.match(readme, /assets\/logo\.svg/);
    assert.match(readme, /assets\/print\.png/);
    assert.match(readme, /assets\/grafico\.svg/);
    assert.match(readme, /10190/);
  }
  assert.match(en, /Urban Climate Lab/);
  assert.match(pt, /Laboratório de Clima Urbano/);
  assert.match(es, /Laboratorio de Clima Urbano/);
});
