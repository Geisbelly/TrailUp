import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { EMBLEMAS_DA_GUILDA, emblemaDaGuilda } from "./emblemaDaGuilda";

describe("emblemaDaGuilda", () => {
  it("cada emblema tem chave, desenho e nome próprios", () => {
    for (const campo of ["chave", "icone", "nome"] as const) {
      assert.equal(new Set(EMBLEMAS_DA_GUILDA.map((e) => e[campo])).size, EMBLEMAS_DA_GUILDA.length, campo);
    }
  });

  it("oferece pelo menos 14 emblemas", () => {
    assert.ok(EMBLEMAS_DA_GUILDA.length >= 14, String(EMBLEMAS_DA_GUILDA.length));
  });

  it("mantém as chaves que o banco já guarda, na frente, com constellation como padrão", () => {
    assert.deepEqual(EMBLEMAS_DA_GUILDA.slice(0, 5).map((e) => e.chave), ["constellation", "shield-star", "sword-cross", "star-four-points", "compass-outline"]);
    assert.equal(emblemaDaGuilda("owl").nome, "Coruja");
    assert.equal(emblemaDaGuilda("compass-outline").icone, "lighthouse");
    assert.equal(emblemaDaGuilda("qualquer-outro").chave, "constellation");
    assert.equal(emblemaDaGuilda(null).chave, "constellation");
  });

  it("o desenho de cada emblema não aparece em outro arquivo do app", () => {
    const aqui = fileURLToPath(import.meta.url);
    const src = join(dirname(aqui), "..", "..");
    const proprios = new Set([aqui, aqui.replace(/\.test\.ts$/, ".ts")]);
    const arquivos: string[] = [];
    (function andar(d: string) {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) andar(p);
        else if (/\.tsx?$/.test(e.name) && !proprios.has(p)) arquivos.push(p);
      }
    })(src);
    const donos = EMBLEMAS_DA_GUILDA.flatMap(({ icone }) =>
      arquivos.filter((p) => readFileSync(p, "utf8").includes(`"${icone}"`)).map((p) => `${icone} em ${relative(src, p)}`));
    assert.deepEqual(donos, []);
  });
});
