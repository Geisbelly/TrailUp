import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeDesafioDaArena, type DesafioDaArena, type NovoDesafio } from "./arenaModel";
import {
  esvaziarVaga,
  faseDaPartida,
  ladosDoPlacar,
  ocuparVaga,
  ordemDaEspera,
  papelDoColega,
  proximaVagaVazia,
  situacaoDoParticipante,
} from "./partidaModel";

const ANA = "a";
const BIA = "b";
const CAIO = "c";
const DUDA = "d";

const partida = (extra: Record<string, unknown> = {}): DesafioDaArena =>
  normalizeDesafioDaArena({
    id: "p1",
    formato: "dupla",
    modo: "precisao",
    status: "aberto",
    questoes: 5,
    minha_equipe: 2,
    guilda_nome: "Alfa",
    guilda_rival_nome: "Beta",
    participantes: [
      { aluno_id: ANA, nome: "Ana", equipe: 1, estado: "aceito", acertos: 3, respondidas: 5 },
      { aluno_id: BIA, nome: "Bia", equipe: 1, estado: "aceito", acertos: 4, respondidas: 5 },
      { aluno_id: CAIO, nome: "Caio", equipe: 2, estado: "aceito", acertos: 5, respondidas: 5 },
      { aluno_id: DUDA, nome: "Duda", equipe: 2, estado: "convidado", acertos: 0, respondidas: 0 },
    ],
    ...extra,
  }) as DesafioDaArena;

describe("ordemDaEspera", () => {
  it("põe a minha equipe primeiro, comigo à frente, e mantém quem recusou", () => {
    const d = partida();
    d.participantes[0] = { ...d.participantes[0], estado: "recusado" };
    const ordem = ordemDaEspera(d, DUDA).map((p) => p.alunoId);
    assert.deepEqual(ordem, [DUDA, CAIO, ANA, BIA]);
  });
});

describe("ladosDoPlacar", () => {
  it("põe a minha equipe à esquerda, mesmo quando sou da equipe 2", () => {
    const { meu, rival } = ladosDoPlacar(partida(), CAIO);
    assert.equal(meu.equipe, 2);
    assert.equal(meu.nome, "Você e Duda");
    assert.equal(rival.nome, "Ana e Bia");
  });

  it("põe quem está olhando primeiro, no nome e nos rostos", () => {
    const { meu } = ladosDoPlacar(partida(), DUDA);
    assert.equal(meu.nome, "Você e Caio");
    assert.equal(meu.integrantes[0].alunoId, DUDA);
  });

  it("soma os acertos da equipe e mede a energia contra questões × integrantes", () => {
    const { meu, rival } = ladosDoPlacar(partida(), CAIO);
    assert.equal(rival.acertos, 7);
    assert.equal(rival.total, 10);
    assert.equal(rival.energia, 0.7);
    assert.equal(meu.acertos, 5);
    assert.equal(meu.respondidas, 5);
  });

  it("não conta quem recusou no total do lado", () => {
    const d = partida();
    d.participantes[3] = { ...d.participantes[3], estado: "recusado" };
    const { meu } = ladosDoPlacar(d, CAIO);
    assert.equal(meu.integrantes.length, 1);
    assert.equal(meu.total, 5);
    assert.equal(meu.energia, 1);
  });

  it("na guilda troca os nomes para quem é da equipe 2", () => {
    const { meu, rival } = ladosDoPlacar(partida({ formato: "guilda" }), CAIO);
    assert.equal(meu.nome, "Beta");
    assert.equal(rival.nome, "Alfa");
  });
});

describe("faseDaPartida", () => {
  const q = (resp: string | null) => ({ ordem: 1, questaoId: 1, enunciado: "", tipo: null, alternativas: [], midiaUrl: null, minhaResposta: resp, correta: null, respostaCorreta: null });
  it("jogar enquanto há questão sem resposta minha", () => {
    assert.equal(faseDaPartida({ status: "aberto", questoes: [q("x"), q(null)] }), "jogar");
  });
  it("aguardando quando respondi tudo e a partida segue aberta", () => {
    assert.equal(faseDaPartida({ status: "aberto", questoes: [q("x")] }), "aguardando");
  });
  it("encerrada vence tudo", () => {
    assert.equal(faseDaPartida({ status: "encerrado", questoes: [q(null)] }), "encerrada");
  });
});

describe("situacaoDoParticipante", () => {
  it("diz o que falta a cada um", () => {
    const [ana, , , duda] = partida().participantes;
    assert.equal(situacaoDoParticipante(ana, 5), "Terminou");
    assert.equal(situacaoDoParticipante(duda, 5), "Convite pendente");
    assert.equal(situacaoDoParticipante({ ...ana, respondidas: 2 }, 5), "Respondendo 2/5");
    assert.equal(situacaoDoParticipante({ ...ana, respondidas: 0 }, 5), "Ainda não começou");
  });
});

describe("vagas do lobby", () => {
  const dupla: NovoDesafio = { formato: "dupla", aliado: null, adversarios: [], guildaId: null, guildaRival: null };

  it("preenche a dupla primeiro e depois os adversários", () => {
    let n = dupla;
    n = ocuparVaga(n, proximaVagaVazia(n)!, ANA);
    n = ocuparVaga(n, proximaVagaVazia(n)!, BIA);
    n = ocuparVaga(n, proximaVagaVazia(n)!, CAIO);
    assert.deepEqual([n.aliado, n.adversarios], [ANA, [BIA, CAIO]]);
    assert.equal(proximaVagaVazia(n), null);
  });

  it("tira o colega da vaga antiga ao pô-lo em outra", () => {
    let n = ocuparVaga(dupla, { lado: "aliado", indice: 0 }, ANA);
    n = ocuparVaga(n, { lado: "adversario", indice: 0 }, ANA);
    assert.equal(n.aliado, null);
    assert.deepEqual(n.adversarios, [ANA]);
    assert.equal(papelDoColega(n, ANA), "adversario");
  });

  it("esvaziar um adversário não deixa buraco na lista", () => {
    const n = esvaziarVaga({ ...dupla, adversarios: [BIA, CAIO] }, { lado: "adversario", indice: 0 });
    assert.deepEqual(n.adversarios, [CAIO]);
  });

  it("no duelo a vaga única troca de dono", () => {
    const solo: NovoDesafio = { ...dupla, formato: "solo", adversarios: [ANA] };
    assert.deepEqual(ocuparVaga(solo, { lado: "adversario", indice: 0 }, BIA).adversarios, [BIA]);
  });
});
