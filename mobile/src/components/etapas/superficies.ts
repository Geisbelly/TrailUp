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
export function misturarAteOTextoPassar(fundo: string, cor: string, texto: string, porcento: number, minimo: number): string {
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

/** Fundo de uma peça marcada por uma cor de estado (acerto, erro): tinge sem tirar o texto do AAA. */
export function pecaTingida(palette: ProfileShellPalette, cor: string): string {
  return misturarAteOTextoPassar(superficiesDaEtapa(palette).peca, cor, palette.text, 18, 7);
}

/** Cores das camadas de efeito (efeitos.tsx). O texto é conferido contra o pior caso delas. */
export type CamadasDoCartao = {
  /** Gradiente do cartão, do alto (com o tom do perfil) para baixo. Levemente translúcido. */
  gradiente: [string, string, string];
  brilhoDoTopo: string;
  /** Luz das orbes que flutuam no meio e embaixo do cartão. */
  orbe: string;
  reflexo: string;
  /** Luz no alto das peças; a força cai onde o texto perderia o AAA. */
  luzDaPeca: string;
  botao: [string, string];
};

/**
 * O pior fundo que o cenário pode deixar atrás do cartão: arte branca sob o véu do palco
 * (`PalcoDaArena`, preto a 50% no alto). O alto do cartão é ajustado contra ele.
 */
export const PIOR_FUNDO_DO_CENARIO = "#808080";

/** Cor final de `cor` (com alfa) pintada sobre `fundo` opaco. */
export function sobre(fundo: string, cor: string): string {
  const c = tinycolor(cor);
  return tinycolor.mix(fundo, c.clone().setAlpha(1), c.getAlpha() * 100).toHexString();
}

const memoriaDasCamadas = new WeakMap<ProfileShellPalette, CamadasDoCartao>();

export function camadasDoCartao(palette: ProfileShellPalette): CamadasDoCartao {
  const pronta = memoriaDasCamadas.get(palette);
  if (pronta) return pronta;
  const sup = superficiesDaEtapa(palette);
  // O alto do cartão leva o tom do perfil, um brilho do accent e deixa o cenário aparecer um pouco.
  // Começa forte e cede, nesta ordem, até o texto passar 7:1 no pior caso: brilho, tom, opacidade.
  let tom = 24;
  let brilho = 0.2;
  let opacidade = 0.9;
  const altoFinal = () => sobre(sobre(PIOR_FUNDO_DO_CENARIO, tinycolor(tinycolor.mix(sup.base, palette.accent, tom)).setAlpha(opacidade).toRgbString()), tinycolor(palette.accent).setAlpha(brilho).toRgbString());
  for (let i = 0; i < 60 && tinycolor.readability(palette.text, altoFinal()) < 7; i++) {
    if (brilho > 0.08) brilho = Math.round((brilho - 0.02) * 100) / 100;
    else if (tom > 8) tom -= 2;
    else opacidade = Math.min(0.98, Math.round((opacidade + 0.01) * 100) / 100);
  }
  const topo = tinycolor.mix(sup.base, palette.accent, tom).toHexString();
  const meio = tinycolor(sup.base).setAlpha(Math.max(opacidade, 0.94)).toRgbString();
  let orbe = 0.22;
  while (orbe > 0.04 && tinycolor.readability(palette.text, sobre(sobre(PIOR_FUNDO_DO_CENARIO, meio), tinycolor(palette.accent).setAlpha(orbe).toRgbString())) < 7) {
    orbe = Math.round((orbe - 0.02) * 100) / 100;
  }
  const comAlfa = (cor: string, a: number) => tinycolor(cor).setAlpha(a).toRgbString();
  let luz = 0.08;
  while (luz > 0 && (
    tinycolor.readability(palette.text, tinycolor.mix(sup.peca, "#ffffff", luz * 100)) < 7
    || tinycolor.readability(palette.text, tinycolor.mix(sup.pecaAtiva, "#ffffff", luz * 100)) < 7)) {
    luz = Math.round((luz - 0.01) * 100) / 100;
  }
  const camadas: CamadasDoCartao = {
    gradiente: [comAlfa(topo, opacidade), comAlfa(sup.base, Math.max(opacidade, 0.94)), comAlfa(sup.recuo, 0.97)],
    brilhoDoTopo: comAlfa(palette.accent, brilho),
    orbe: comAlfa(palette.accent, orbe),
    reflexo: comAlfa(palette.text, 0.09),
    luzDaPeca: `rgba(255,255,255,${luz})`,
    botao: [tinycolor.mix(palette.accent, "#ffffff", 18).toHexString(), tinycolor(palette.accent).toHexString()],
  };
  memoriaDasCamadas.set(palette, camadas);
  return camadas;
}
