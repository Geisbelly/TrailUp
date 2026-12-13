/**
 * As etapas dos jogos do Social (spec `2026-12-12-social-em-etapas-design.md`): uma decisão por
 * página, na ordem em que o aluno monta a partida, e a busca das listas de gente e de guilda.
 * Lógica pura, sem React, para o teste rodar no `node:test`.
 */
import type { NovoDesafio } from "./arenaModel";
import type { Vaga } from "./partidaModel";
import type { Consequencia, Formato } from "@/utils/eixosDoDesafio";

/** Minúsculas e sem acento: "Júlia" acha "julia", e "JU" acha "Júlia". */
export function textoDeBusca(texto: string | null | undefined): string {
  return (texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Filtra pelo que o aluno digitou, em qualquer parte do nome (e do apelido, se `nomes` devolver
 * os dois). Busca vazia devolve a lista inteira, na mesma ordem.
 */
export function filtrarPorBusca<T>(itens: readonly T[], busca: string, nomes: (item: T) => (string | null | undefined)[]): T[] {
  const alvo = textoDeBusca(busca);
  if (!alvo) return [...itens];
  return itens.filter((item) => nomes(item).some((n) => textoDeBusca(n).includes(alvo)));
}

type Pessoa = { nome: string; apelido?: string | null; online?: boolean; status?: string };

/** Online primeiro, depois amigos, depois o nome: quem tem mais chance de aceitar aparece antes. */
export function ordenarPessoas<T extends Pessoa>(pessoas: readonly T[]): T[] {
  const nome = (p: T) => textoDeBusca(p.apelido || p.nome);
  return [...pessoas].sort(
    (a, b) =>
      Number(Boolean(b.online)) - Number(Boolean(a.online)) ||
      Number(b.status === "friend") - Number(a.status === "friend") ||
      nome(a).localeCompare(nome(b)),
  );
}

// ── Arena ────────────────────────────────────────────────────────────────────────────────

export type EtapaDaArena = "formato" | "modo" | "dupla" | "adversarios" | "confirmar";

/** "Sua dupla" só existe no 2x2; no duelo e na guilda são 4 etapas. */
export function etapasDaArena(formato: NovoDesafio["formato"]): EtapaDaArena[] {
  return ["formato", "modo", ...(formato === "dupla" ? (["dupla"] as const) : []), "adversarios", "confirmar"];
}

/** Na confirmação, tocar numa vaga leva à etapa que a preenche. */
export function etapaDaVaga(v: Vaga): EtapaDaArena {
  return v.lado === "aliado" ? "dupla" : "adversarios";
}

/** O que falta para sair da etapa, ou null quando ela está completa. */
export function faltaNaEtapaDaArena(etapa: EtapaDaArena, n: NovoDesafio): string | null {
  if (etapa === "dupla") return n.aliado ? null : "Escolha sua dupla.";
  if (etapa !== "adversarios") return null;
  if (n.formato === "guilda") return n.guildaRival ? null : "Escolha a guilda rival.";
  const precisa = n.formato === "dupla" ? 2 : 1;
  if (n.adversarios.length >= precisa) return null;
  return precisa === 1 ? "Escolha um adversário." : `Escolha mais ${precisa - n.adversarios.length === 1 ? "um adversário" : "dois adversários"}.`;
}

/**
 * Partida rápida na etapa de adversários: sorteia só as vagas que estão vazias. A dupla e quem o
 * aluno já escolheu ficam; online vem antes, como em `sortearParaArena`.
 */
export function sortearVagasVazias(
  n: NovoDesafio,
  colegas: readonly { alunoId: string; online: boolean }[],
  rivais: readonly { id: string }[],
  sorteio: () => number = Math.random,
): NovoDesafio {
  const embaralhar = <T,>(lista: readonly T[]): T[] => {
    const c = [...lista];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(sorteio() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };
  if (n.formato === "guilda") {
    if (n.guildaRival) return n;
    return { ...n, guildaRival: embaralhar(rivais.filter((g) => g.id !== n.guildaId))[0]?.id ?? null };
  }
  const precisa = n.formato === "dupla" ? 2 : 1;
  const usados = new Set([n.aliado, ...n.adversarios]);
  const livres = colegas.filter((c) => !usados.has(c.alunoId));
  const fila = [...embaralhar(livres.filter((c) => c.online)), ...embaralhar(livres.filter((c) => !c.online))].map((c) => c.alunoId);
  return { ...n, adversarios: [...n.adversarios, ...fila].slice(0, precisa) };
}

// ── Desafio da guilda ────────────────────────────────────────────────────────────────────

export type EtapaDoDesafio = "quem" | "pontuacao" | "dificuldade" | "consequencia" | "parceiro" | "confirmar";

/** O parceiro só aparece na Dupla, que `guilda_desafio_criar` recusa sem `p_aliado`. */
export function etapasDoDesafioDaGuilda(formato: Formato): EtapaDoDesafio[] {
  return ["quem", "pontuacao", "dificuldade", "consequencia", ...(formato === "dupla" ? (["parceiro"] as const) : []), "confirmar"];
}

/** "Evento" só conta com um evento aberto na turma; sem ele, a opção não aparece. */
export function consequenciasDisponiveis<T extends { chave: Consequencia }>(todas: readonly T[], temEventoAberto: boolean): T[] {
  return todas.filter((c) => c.chave !== "evento" || temEventoAberto);
}

// ── Guilda ───────────────────────────────────────────────────────────────────────────────

export type EtapaDaGuilda = "nome" | "visual" | "composicao" | "confirmar";

export const ETAPAS_DA_GUILDA: readonly EtapaDaGuilda[] = ["nome", "visual", "composicao", "confirmar"];

export type RascunhoDaGuilda = { nome: string; modo: "misto" | "perfil"; perfil: string | null };

export function faltaNaEtapaDaGuilda(etapa: EtapaDaGuilda, r: RascunhoDaGuilda): string | null {
  if (etapa === "nome") return r.nome.trim() ? null : "Dê um nome à guilda.";
  if (etapa === "composicao") return r.modo === "perfil" && !r.perfil ? "Escolha o perfil da guilda." : null;
  return null;
}

/** "mastermind" → "Mastermind": os perfis são nomes próprios, iguais em toda a interface. */
export function rotuloDoPerfil(perfil: string | null | undefined): string {
  const v = (perfil ?? "").trim();
  return v ? v.charAt(0).toUpperCase() + v.slice(1).toLowerCase() : "";
}

/** Convidar várias pessoas: uma chamada por vez, e quem falhou é dito sem desfazer os outros. */
export async function convidarVarios(
  ids: readonly string[],
  convidar: (alunoId: string) => Promise<unknown>,
): Promise<{ ok: string[]; falhas: { alunoId: string; erro: unknown }[] }> {
  const ok: string[] = [];
  const falhas: { alunoId: string; erro: unknown }[] = [];
  for (const alunoId of ids) {
    try {
      await convidar(alunoId);
      ok.push(alunoId);
    } catch (erro) {
      falhas.push({ alunoId, erro });
    }
  }
  return { ok, falhas };
}

const ERROS_DO_DESAFIO: [string, string][] = [
  ["guilda_sem_questoes_liberadas", "Ainda não há questões liberadas para a guilda. Avancem na trilha e tentem de novo."],
  ["guilda_desafio_aliado_obrigatorio", "Escolha o parceiro da dupla."],
  ["guilda_desafio_aliado_fora_da_turma", "Esse colega não está mais na turma. Escolha outro parceiro."],
  ["guilda_desafio_aliado_invalido", "Escolha outro parceiro."],
  ["guilda_desafio_sem_permissao", "Só quem é da guilda cria desafio nela."],
  ["guilda_desafio_consequencia_invalida", "Essa consequência não vale agora. Escolha outra."],
];

/** O erro de `guilda_desafio_criar` em português, para aparecer na tela e não só no console. */
export function mensagemDoDesafioDaGuilda(erro: unknown): string {
  const codigo = String((erro as { message?: unknown })?.message ?? erro ?? "");
  return ERROS_DO_DESAFIO.find(([c]) => codigo.includes(c))?.[1] ?? "Não foi possível criar o desafio. Tente de novo.";
}
