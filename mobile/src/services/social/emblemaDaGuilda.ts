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
 *
 * Os cinco primeiros são os de antes, na mesma ordem. Os seguintes usam o próprio nome do ícone
 * como chave. O banco aceita qualquer texto em `emblema`, então emblema novo não pede migration;
 * o app instalado antes desta lista mostra a arte de sempre para qualquer chave.
 */
export type EmblemaDaGuilda = { chave: string; icone: string; nome: string };

export const EMBLEMAS_DA_GUILDA: readonly EmblemaDaGuilda[] = [
  { chave: "constellation", icone: "star-shooting", nome: "Estrela cadente" },
  { chave: "shield-star", icone: "shield-star", nome: "Escudo estrelado" },
  { chave: "sword-cross", icone: "chess-rook", nome: "Torre" },
  { chave: "star-four-points", icone: "flag-variant", nome: "Estandarte" },
  { chave: "compass-outline", icone: "lighthouse", nome: "Farol" },
  { chave: "owl", icone: "owl", nome: "Coruja" },
  { chave: "wizard-hat", icone: "wizard-hat", nome: "Chapéu de mago" },
  { chave: "crystal-ball", icone: "crystal-ball", nome: "Bola de cristal" },
  { chave: "rocket-launch", icone: "rocket-launch", nome: "Foguete" },
  { chave: "chess-queen", icone: "chess-queen", nome: "Rainha" },
  { chave: "anchor", icone: "anchor", nome: "Âncora" },
  { chave: "sail-boat", icone: "sail-boat", nome: "Veleiro" },
  { chave: "paw", icone: "paw", nome: "Pata" },
  { chave: "butterfly-outline", icone: "butterfly-outline", nome: "Borboleta" },
  { chave: "moon-waning-crescent", icone: "moon-waning-crescent", nome: "Lua" },
  { chave: "white-balance-sunny", icone: "white-balance-sunny", nome: "Sol" },
  { chave: "unicorn-variant", icone: "unicorn-variant", nome: "Unicórnio" },
  { chave: "bee", icone: "bee", nome: "Abelha" },
  { chave: "cat", icone: "cat", nome: "Gato" },
  { chave: "rabbit", icone: "rabbit", nome: "Coelho" },
  { chave: "turtle", icone: "turtle", nome: "Tartaruga" },
  { chave: "penguin", icone: "penguin", nome: "Pinguim" },
  { chave: "panda", icone: "panda", nome: "Panda" },
  { chave: "cactus", icone: "cactus", nome: "Cacto" },
  { chave: "mushroom-outline", icone: "mushroom-outline", nome: "Cogumelo" },
  { chave: "flower-tulip-outline", icone: "flower-tulip-outline", nome: "Tulipa" },
  { chave: "clover", icone: "clover", nome: "Trevo" },
  { chave: "atom", icone: "atom", nome: "Átomo" },
  { chave: "puzzle-outline", icone: "puzzle-outline", nome: "Quebra-cabeça" },
  { chave: "guitar-electric", icone: "guitar-electric", nome: "Guitarra" },
  { chave: "snowflake", icone: "snowflake", nome: "Floco de neve" },
  { chave: "volcano", icone: "volcano", nome: "Vulcão" },
  { chave: "ufo-outline", icone: "ufo-outline", nome: "Disco voador" },
];

/** O emblema guardado na guilda. Valor desconhecido ou vazio cai no padrão do banco. */
export function emblemaDaGuilda(chave: string | null | undefined): EmblemaDaGuilda {
  return EMBLEMAS_DA_GUILDA.find((e) => e.chave === chave) ?? EMBLEMAS_DA_GUILDA[0];
}
