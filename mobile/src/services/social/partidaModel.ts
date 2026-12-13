import type { DesafioDaArena, ModoDaArena, NovoDesafio, ParticipanteDaArena } from "./arenaModel";
import { proximaQuestao, type DesafioEmJogo } from "./desafioModel";

/**
 * O que as telas da Arena (`app/arena/`) desenham a partir do que o banco devolve. Nada aqui conta
 * ponto nem Elo: o placar é a soma de acertos que `arena_listar` já traz por participante, e o
 * resultado e o Elo são os do banco (`resultadoParaMim`, `meuElo`).
 */

/** Um lado do confronto, sempre visto por quem está olhando: o meu fica à esquerda. */
export type LadoDoPlacar = {
  equipe: number;
  nome: string;
  integrantes: ParticipanteDaArena[];
  acertos: number;
  respondidas: number;
  /** Questões que esse lado ainda pode responder: `questoes × integrantes que não recusaram`. */
  total: number;
  /** Acertos ÷ total, de 0 a 1. É a barra de energia: só sobe com acerto. */
  energia: number;
};

const somar = (lista: ParticipanteDaArena[], campo: "acertos" | "respondidas") =>
  lista.reduce((t, p) => t + p[campo], 0);

function lado(d: DesafioDaArena, equipe: number, meuId: string | null, nomeDaGuilda: string | null): LadoDoPlacar {
  // Quem está olhando vem primeiro: "Você e Dois", e o primeiro rosto do placar é o seu.
  const integrantes = d.participantes
    .filter((p) => p.equipe === equipe && p.estado !== "recusado")
    .sort((a, b) => Number(b.alunoId === meuId) - Number(a.alunoId === meuId));
  const acertos = somar(integrantes, "acertos");
  const total = Math.max(1, d.questoes * Math.max(1, integrantes.length));
  const nome =
    d.formato === "guilda"
      ? nomeDaGuilda ?? "Guilda"
      : integrantes.map((p) => (p.alunoId === meuId ? "Você" : p.nome)).join(" e ") || "?";
  return { equipe, nome, integrantes, acertos, respondidas: somar(integrantes, "respondidas"), total, energia: Math.min(1, acertos / total) };
}

/**
 * Os dois lados do placar. `guilda_nome` é a guilda da equipe 1 (quem criou) e `guilda_rival_nome` a
 * da equipe 2: quem está na equipe 2 vê os nomes trocados, porque o lado dele fica à esquerda.
 */
export function ladosDoPlacar(d: DesafioDaArena, meuId: string | null): { meu: LadoDoPlacar; rival: LadoDoPlacar } {
  const minha = d.minhaEquipe === 2 ? 2 : 1;
  const outra = minha === 1 ? 2 : 1;
  const nomeDa = (equipe: number) => (equipe === 1 ? d.guildaNome : d.rivalNome);
  return { meu: lado(d, minha, meuId, nomeDa(minha)), rival: lado(d, outra, meuId, nomeDa(outra)) };
}

/**
 * A lista da espera na mesma ordem do placar: a minha equipe primeiro, eu à frente dela, e quem
 * recusou continua na lista (com a situação "Recusou"), ao contrário do placar.
 */
export function ordemDaEspera(d: DesafioDaArena, meuId: string | null): ParticipanteDaArena[] {
  const minha = d.minhaEquipe === 2 ? 2 : 1;
  const peso = (p: ParticipanteDaArena) => (p.equipe === minha ? 0 : 2) + (p.alunoId === meuId ? 0 : 1);
  return [...d.participantes].sort((a, b) => peso(a) - peso(b));
}

export type FaseDaPartida = "jogar" | "aguardando" | "encerrada";

/** Em que ponto a tela da partida está para mim. */
export function faseDaPartida(d: Pick<DesafioEmJogo, "status" | "questoes">): FaseDaPartida {
  if (d.status === "encerrado") return "encerrada";
  return proximaQuestao(d as DesafioEmJogo) ? "jogar" : "aguardando";
}

/** O que dizer de cada colega na espera, pelo estado dele. */
export function situacaoDoParticipante(p: ParticipanteDaArena, questoes: number): string {
  if (p.estado === "convidado") return "Convite pendente";
  if (p.estado === "recusado") return "Recusou";
  if (questoes > 0 && p.respondidas >= questoes) return "Terminou";
  return p.respondidas > 0 ? `Respondendo ${p.respondidas}/${questoes}` : "Ainda não começou";
}

export const ROTULO_DO_MODO: Record<ModoDaArena, string> = {
  precisao: "Precisão",
  velocidade: "Velocidade",
  todos: "Todos",
};

export function rotuloDoModo(modo: string): string {
  return ROTULO_DO_MODO[modo as ModoDaArena] ?? modo;
}

export const ROTULO_DO_FORMATO: Record<string, string> = {
  solo: "Duelo 1x1",
  dupla: "Dupla 2x2",
  guilda: "Guilda x guilda",
};

// ── Lobby: as vagas do confronto ─────────────────────────────────────────────────────────

/** Uma vaga do palco do lobby: a dupla fica do meu lado, os adversários do outro. */
export type Vaga = { lado: "aliado" | "adversario"; indice: number };

export function vagasDoFormato(formato: NovoDesafio["formato"]): Vaga[] {
  if (formato === "dupla") return [{ lado: "aliado", indice: 0 }, { lado: "adversario", indice: 0 }, { lado: "adversario", indice: 1 }];
  if (formato === "solo") return [{ lado: "adversario", indice: 0 }];
  return [];
}

export function ocupanteDaVaga(n: NovoDesafio, v: Vaga): string | null {
  return v.lado === "aliado" ? n.aliado : n.adversarios[v.indice] ?? null;
}

/** A primeira vaga vazia, que é onde o próximo colega tocado entra. */
export function proximaVagaVazia(n: NovoDesafio): Vaga | null {
  return vagasDoFormato(n.formato).find((v) => !ocupanteDaVaga(n, v)) ?? null;
}

/**
 * Põe o colega na vaga. Se ele já estava em outra vaga, sai de lá: cada colega aparece uma vez,
 * a mesma regra que `validarNovoDesafio` e o banco cobram. Os adversários ficam compactos, sem
 * buraco no meio, porque o banco recebe uma lista.
 */
export function ocuparVaga(n: NovoDesafio, v: Vaga, alunoId: string): NovoDesafio {
  const semEle = { ...n, aliado: n.aliado === alunoId ? null : n.aliado, adversarios: n.adversarios.filter((x) => x !== alunoId) };
  if (v.lado === "aliado") return { ...semEle, aliado: alunoId };
  const lista = [...semEle.adversarios];
  const max = n.formato === "dupla" ? 2 : 1;
  if (v.indice < lista.length) lista[v.indice] = alunoId;
  else lista.push(alunoId);
  return { ...semEle, adversarios: lista.slice(0, max) };
}

export function esvaziarVaga(n: NovoDesafio, v: Vaga): NovoDesafio {
  if (v.lado === "aliado") return { ...n, aliado: null };
  return { ...n, adversarios: n.adversarios.filter((_, i) => i !== v.indice) };
}

/** Onde o colega está no confronto montado, para o cartão dele mostrar. */
export function papelDoColega(n: NovoDesafio, alunoId: string): "aliado" | "adversario" | null {
  if (n.aliado === alunoId) return "aliado";
  return n.adversarios.includes(alunoId) ? "adversario" : null;
}
