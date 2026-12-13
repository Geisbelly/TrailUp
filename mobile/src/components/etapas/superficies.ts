import tinycolor from "tinycolor2";

import type { ProfileShellPalette } from "@/utils/profileShellPalette";

/**
 * Camadas das telas em etapas, do fundo para a frente. No tema escuro a elevação se mostra
 * clareando: o que está mais à frente (e é tocável) é mais claro que o que está atrás. A primeira
 * versão fazia o contrário (peças num preto fixo sobre o cartão-base, que é mais claro), e as
 * peças viravam buracos escuros.
 *
 * - `base`: o cartão principal, onde a etapa inteira se apoia.
 * - `recuo`: o palco do confronto e o miolo dos ícones, um degrau ATRÁS da base.
 * - `peca`: tudo o que se toca (opção, colega, linha do resumo, campo).
 * - `pecaAtiva`: a peça escolhida. A escolha nunca fica só na cor: vem com borda grossa e com
 *   marca (rádio, caixa ou "✓").
 *
 * Os contornos são calculados para passar 3:1 contra a base (WCAG 1.4.11): a diferença de fundo
 * entre base e peça é pequena demais para, sozinha, mostrar onde a peça começa.
 */
export type SuperficiesDaEtapa = {
  base: string;
  recuo: string;
  peca: string;
  pecaAtiva: string;
  contorno: string;
  contornoAtivo: string;
  textoApagado: string;
};

const CONTRASTE_DO_CONTORNO = 3;
const CONTRASTE_DO_TEXTO_APAGADO = 4.5;

/** Sobe a luminosidade (HSL) até `minimo` de contraste, sem mexer em matiz nem saturação. */
function clarearAte(cor: string, fundo: string, minimo: number): string {
  let c = tinycolor(cor);
  for (let i = 0; i < 40 && tinycolor.readability(c, fundo) < minimo; i++) {
    const hsl = c.toHsl();
    c = tinycolor({ ...hsl, l: Math.min(1, hsl.l + 0.02) });
  }
  return c.toHexString();
}

/** Mistura `cor` em `fundo` (até `porcento`), reduzindo até o texto passar `minimo` sobre o resultado. */
function misturarAteOTextoPassar(fundo: string, cor: string, texto: string, porcento: number, minimo: number): string {
  for (let p = porcento; p > 0; p -= 1) {
    const resultado = tinycolor.mix(fundo, cor, p).toHexString();
    if (tinycolor.readability(texto, resultado) >= minimo) return resultado;
  }
  return tinycolor(fundo).toHexString();
}

const memoria = new WeakMap<ProfileShellPalette, SuperficiesDaEtapa>();

/** Cada peça chama com a paleta da tela; a conta sai uma vez por paleta. */
export function superficiesDaEtapa(palette: ProfileShellPalette): SuperficiesDaEtapa {
  const pronta = memoria.get(palette);
  if (pronta) return pronta;
  const calculada = calcular(palette);
  memoria.set(palette, calculada);
  return calculada;
}

function calcular(palette: ProfileShellPalette): SuperficiesDaEtapa {
  const base = tinycolor(palette.surface).toHexString();
  // Nos perfis de matiz claro (Seeker, Achiever) a superfície elevada já fica perto do limite AAA
  // do texto: cada clareada cai até o texto voltar a 7:1, com folga para a peça ativa.
  const peca = misturarAteOTextoPassar(palette.surfaceElevated, palette.text, palette.text, 5, 7.5);
  const pecaAtiva = misturarAteOTextoPassar(peca, palette.accent, palette.text, 16, 7);
  const contorno = clarearAte(palette.border, base, CONTRASTE_DO_CONTORNO);
  // O accent já passa 4,5:1 sobre surfaceElevated; aqui só se garante o 3:1 da borda sobre a base.
  const contornoAtivo = clarearAte(palette.accent, base, CONTRASTE_DO_CONTORNO);
  // textMuted vem com alfa; a conta de contraste precisa da cor já composta sobre a peça.
  const textoApagado = clarearAte(tinycolor.mix(peca, palette.text, 74).toHexString(), peca, CONTRASTE_DO_TEXTO_APAGADO);
  return { base, recuo: tinycolor(palette.background).toHexString(), peca, pecaAtiva, contorno, contornoAtivo, textoApagado };
}
