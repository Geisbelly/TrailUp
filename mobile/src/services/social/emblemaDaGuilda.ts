/**
 * Os emblemas que uma guilda pode escolher (achado 29 dos testes dos jogos: o desenho ignorava a
 * escolha e as cinco opções saíam iguais).
 *
 * `chave` é o que o banco guarda em `guildas.emblema` e não muda: guildas antigas já gravaram
 * esses valores, e `guilda_criar` usa `constellation` como padrão. O que muda é o desenho.
 * Três das chaves são nomes de ícone que já têm outro dono no app (`sword-cross` é duelo,
 * `compass-outline` e `star-four-points` são da trilha), então o desenho não é a chave: cada
 * emblema tem um ícone que só a guilda usa ("um ícone, um significado", CLAUDE.md). O teste ao
 * lado falha se algum deles aparecer em outro arquivo do app.
 */
export type EmblemaDaGuilda = { chave: string; icone: string; nome: string };

export const EMBLEMAS_DA_GUILDA: readonly EmblemaDaGuilda[] = [
  { chave: "constellation", icone: "star-shooting", nome: "Estrela cadente" },
  { chave: "shield-star", icone: "shield-star", nome: "Escudo estrelado" },
  { chave: "sword-cross", icone: "chess-rook", nome: "Torre" },
  { chave: "star-four-points", icone: "flag-variant", nome: "Estandarte" },
  { chave: "compass-outline", icone: "lighthouse", nome: "Farol" },
];

/** O emblema guardado na guilda. Valor desconhecido ou vazio cai no padrão do banco. */
export function emblemaDaGuilda(chave: string | null | undefined): EmblemaDaGuilda {
  return EMBLEMAS_DA_GUILDA.find((e) => e.chave === chave) ?? EMBLEMAS_DA_GUILDA[0];
}
