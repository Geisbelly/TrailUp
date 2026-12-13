/**
 * O tipo do boss como o aluno lê. `enemy.archetype` é um identificador em inglês (o padrão do
 * app é `phantom`; a API manda `night-stalker`, `arena-tyrant`…), e o chip o mostrava cru
 * (achado 6 dos testes dos jogos). Identificador conhecido vira português; identificador que
 * não se conhece some, em vez de aparecer em inglês; texto livre (o modelo pode escrever em
 * português) passa como veio.
 */
const ROTULOS: Record<string, string> = {
  phantom: "Fantasma",
  "night-stalker": "Espreitador noturno",
  "fallen-usurper": "Usurpador caído",
  "arena-tyrant": "Tirano da arena",
  "shadow-puppeteer": "Manipulador das sombras",
  "chaos-saboteur": "Sabotador do caos",
  "toxic-demagogue": "Demagogo tóxico",
  "void-entity": "Entidade do vazio",
};

const POR_PALAVRA: [RegExp, string][] = [
  [/mech|robot|golem/, "Mecânico"],
  [/scholar|mage|wizard|sorcer/, "Arcano"],
  [/beast|wolf|dragon/, "Selvagem"],
  [/ghost|specter|spectre|phantom/, "Fantasma"],
];

export function rotuloDoArquetipo(arquetipo: string | null | undefined): string | null {
  const bruto = String(arquetipo ?? "").trim();
  if (!bruto) return null;
  const chave = bruto.toLowerCase().replace(/[\s_]+/g, "-");
  if (ROTULOS[chave]) return ROTULOS[chave];
  for (const [padrao, rotulo] of POR_PALAVRA) if (padrao.test(chave)) return rotulo;
  // Identificador (minúsculas e hífen, sem acento nem espaço) que não está na lista: é inglês.
  if (/^[a-z0-9-]+$/.test(bruto)) return null;
  return bruto;
}
