import assert from "node:assert/strict";
import { describe, it } from "node:test";
import tinycolor from "tinycolor2";

import { buildProfileShellPaletteFromAccent, resolveSystemVisualTheme } from "@/utils/profileShellPalette";

import { COR_ACERTO, COR_ERRO } from "@/components/arena/cores";

import { camadasDoCartao, pecaTingida, PIOR_FUNDO_DO_CENARIO, sobre, superficiesDaEtapa } from "./superficies";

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

const contraste = (a: string, b: string) => tinycolor.readability(a, b);
const luz = (c: string) => tinycolor(c).getLuminance();

describe("superficiesDaEtapa", () => {
  for (const [perfil, cor] of Object.entries(ASSINATURA)) {
    const palette = buildProfileShellPaletteFromAccent(cor, resolveSystemVisualTheme(perfil));
    const sup = superficiesDaEtapa(palette);

    it(`${perfil}: o que está à frente é mais claro (recuo < base < peça < peça ativa)`, () => {
      assert.ok(luz(sup.recuo) < luz(sup.base));
      assert.ok(luz(sup.base) < luz(sup.peca));
      assert.ok(luz(sup.peca) < luz(sup.pecaAtiva));
    });

    it(`${perfil}: texto AAA (7:1) sobre a peça e sobre a peça ativa`, () => {
      assert.ok(contraste(palette.text, sup.peca) >= 7, `${contraste(palette.text, sup.peca)}`);
      assert.ok(contraste(palette.text, sup.pecaAtiva) >= 7, `${contraste(palette.text, sup.pecaAtiva)}`);
    });

    it(`${perfil}: texto apagado passa 4,5:1 sobre a peça`, () => {
      assert.ok(contraste(sup.textoApagado, sup.peca) >= 4.5);
    });

    it(`${perfil}: contornos passam 3:1 contra a base (WCAG 1.4.11)`, () => {
      assert.ok(contraste(sup.contorno, sup.base) >= 3);
      assert.ok(contraste(sup.contornoAtivo, sup.base) >= 3);
    });

    it(`${perfil}: alternativa certa e errada tingidas sem tirar o texto do AAA`, () => {
      for (const cor of [COR_ACERTO, COR_ERRO]) {
        const fundo = pecaTingida(palette, cor);
        assert.ok(contraste(palette.text, fundo) >= 7, `${cor}: ${contraste(palette.text, fundo)}`);
        assert.ok(contraste(cor, sup.base) >= 3, `${cor} como borda: ${contraste(cor, sup.base)}`);
      }
    });

    it(`${perfil}: texto AAA no alto do cartão com arte branca sob o véu e o brilho do topo`, () => {
      const cam = camadasDoCartao(palette);
      // Pior caso: arte branca sob o véu do palco.
      const alto = sobre(PIOR_FUNDO_DO_CENARIO, cam.gradiente[0]);
      const altoComBrilho = sobre(alto, cam.brilhoDoTopo);
      assert.ok(contraste(palette.text, altoComBrilho) >= 7, `${contraste(palette.text, altoComBrilho)}`);
      assert.ok(contraste(palette.text, sobre(PIOR_FUNDO_DO_CENARIO, cam.gradiente[1])) >= 7);
      // As orbes ficam no meio e embaixo, sobre a parada do meio.
      assert.ok(contraste(palette.text, sobre(sobre(PIOR_FUNDO_DO_CENARIO, cam.gradiente[1]), cam.orbe)) >= 7);
    });

    it(`${perfil}: a luz no alto da peça não tira o texto do AAA`, () => {
      const forca = tinycolor(camadasDoCartao(palette).luzDaPeca).getAlpha() * 100;
      assert.ok(contraste(palette.text, tinycolor.mix(sup.peca, "#ffffff", forca).toHexString()) >= 7);
      assert.ok(contraste(palette.text, tinycolor.mix(sup.pecaAtiva, "#ffffff", forca).toHexString()) >= 7);
    });

    it(`${perfil}: o gradiente do botão não piora o texto escuro dele`, () => {
      const [claro, cheio] = camadasDoCartao(palette).botao;
      assert.ok(contraste(palette.background, claro) >= contraste(palette.background, cheio));
    });

    it(`${perfil}: o accent continua legível como ícone na peça ativa`, () => {
      assert.ok(contraste(palette.accent, sup.pecaAtiva) >= 3, `${contraste(palette.accent, sup.pecaAtiva)}`);
    });
  }
});
