import assert from "node:assert/strict";
import { test } from "node:test";

import { rotuloDoArquetipo } from "./rotuloDoArquetipo";

test("o boss padrão e os da API aparecem em português", () => {
  assert.equal(rotuloDoArquetipo("phantom"), "Fantasma");
  assert.equal(rotuloDoArquetipo("night-stalker"), "Espreitador noturno");
  assert.equal(rotuloDoArquetipo("Arena_Tyrant"), "Tirano da arena");
  assert.equal(rotuloDoArquetipo("ancient-mech"), "Mecânico");
});

test("identificador desconhecido some em vez de aparecer em inglês", () => {
  assert.equal(rotuloDoArquetipo("frost-warden"), null);
  assert.equal(rotuloDoArquetipo(""), null);
  assert.equal(rotuloDoArquetipo(null), null);
});

test("texto livre em português passa como veio", () => {
  assert.equal(rotuloDoArquetipo("Guardião das Leis"), "Guardião das Leis");
});
