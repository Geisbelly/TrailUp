import tinycolor from "tinycolor2";

/** Cores de estado fixas, como no resto do app (AAA): não derivam do accent do perfil. */
export const COR_ACERTO = "#62db9b";
export const COR_ERRO = "#ff9c9c";
/**
 * Fundo dos cartões sobre o cenário. Quase sólido de propósito: com o cenário vazando por trás
 * (os 35% a 72% da primeira versão), o texto perdia contraste conforme a arte de cada perfil.
 * O estado ativo é marcado pela borda e pela cor do texto, nunca por um fundo translúcido.
 */
export const FUNDO_DO_CARTAO = "rgba(9,10,18,0.95)";
/** Para peças menores dentro do palco (botão de voltar, vaga vazia, ícone do escudo). */
export const FUNDO_DA_PECA = "rgba(9,10,18,0.9)";
/** O vermelho do adversário, e a cor que o substitui quando o perfil de quem joga já é quente. */
export const COR_RIVAL = "#ff7a6b";
export const COR_RIVAL_FRIA = "#7cc4ff";

/**
 * A cor do outro lado, que nunca pode ser parecida com a minha. O vermelho fixo bate com o accent do
 * Socializer (laranja) e do Daredevil (vermelho): os dois lados do placar saíam da mesma cor. Quando o
 * accent fica a menos de 30° de matiz do vermelho, o rival passa para um azul-claro (AAA sobre o
 * fundo do cartão, como o vermelho).
 */
export function corDoRival(accent: string): string {
  const meu = tinycolor(accent);
  if (!meu.isValid() || meu.toHsl().s < 0.25) return COR_RIVAL;
  const distancia = Math.abs(meu.toHsl().h - tinycolor(COR_RIVAL).toHsl().h);
  return Math.min(distancia, 360 - distancia) < 30 ? COR_RIVAL_FRIA : COR_RIVAL;
}
