import assert from "node:assert/strict";
import { describe, it } from "node:test";
import tinycolor from "tinycolor2";

import { COR_RIVAL, COR_RIVAL_FRIA, FUNDO_DO_CARTAO, corDoRival } from "./cores";

// Cor-assinatura de cada perfil (constants/profileImages.ts).
const ASSINATURA = {
  seeker: "rgb(23, 163, 152)",
  survivor: "#4e5a66",
  daredevil: "#d7263d",
  mastermind: "#5b3fd9",
  conqueror: "#1e4fd6",
  socializer: "rgb(244, 98, 58)",
  achiever: "rgb(201, 162, 39)",
};

describe("corDoRival", () => {
  it("troca o vermelho do rival pelo azul nos perfis quentes", () => {
    assert.equal(corDoRival(ASSINATURA.socializer), COR_RIVAL_FRIA);
    assert.equal(corDoRival(ASSINATURA.daredevil), COR_RIVAL_FRIA);
  });

  it("mantém o vermelho nos outros perfis", () => {
    for (const perfil of ["seeker", "survivor", "mastermind", "conqueror", "achiever"] as const) {
      assert.equal(corDoRival(ASSINATURA[perfil]), COR_RIVAL, perfil);
    }
  });

  it("as duas cores do rival passam no AAA sobre o fundo do cartão", () => {
    const fundo = tinycolor(FUNDO_DO_CARTAO).setAlpha(1);
    for (const cor of [COR_RIVAL, COR_RIVAL_FRIA]) {
      assert.ok(tinycolor.readability(cor, fundo) >= 7, cor);
    }
  });
});
