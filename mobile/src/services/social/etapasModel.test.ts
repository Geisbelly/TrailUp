import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { NovoDesafio } from "./arenaModel";
import {
  consequenciasDisponiveis,
  convidarVarios,
  etapaDaVaga,
  etapasDaArena,
  etapasDoDesafioDaGuilda,
  faltaNaEtapaDaArena,
  faltaNaEtapaDaGuilda,
  filtrarPorBusca,
  mensagemDoDesafioDaGuilda,
  ordenarPessoas,
  rotuloDoPerfil,
  sortearVagasVazias,
  textoDeBusca,
} from "./etapasModel";

const novo = (extra: Partial<NovoDesafio> = {}): NovoDesafio => ({ formato: "solo", aliado: null, adversarios: [], guildaId: "g1", guildaRival: null, ...extra });

describe("busca", () => {
  it("ignora acento, maiúscula e espaço nas pontas", () => {
    assert.equal(textoDeBusca("  Júlia CONCEIÇÃO "), "julia conceicao");
  });

  it("acha pelo nome ou pelo apelido, em qualquer parte", () => {
    const gente = [
      { nome: "Ana Júlia", apelido: null },
      { nome: "Bruno", apelido: "Bru" },
      { nome: "Caio", apelido: "Juca" },
    ];
    const achados = filtrarPorBusca(gente, "ju", (p) => [p.nome, p.apelido]).map((p) => p.nome);
    assert.deepEqual(achados, ["Ana Júlia", "Caio"]);
  });

  it("busca vazia devolve tudo, na mesma ordem", () => {
    const lista = [{ nome: "B" }, { nome: "A" }];
    assert.deepEqual(filtrarPorBusca(lista, "  ", (p) => [p.nome]), lista);
  });

  it("ordena online, depois amigos, depois nome", () => {
    const gente = [
      { nome: "Zeca", online: false, status: "friend" },
      { nome: "Ana", online: false, status: "candidate" },
      { nome: "Bia", online: true, status: "candidate" },
      { nome: "Caio", online: false, status: "friend" },
    ];
    assert.deepEqual(ordenarPessoas(gente).map((p) => p.nome), ["Bia", "Caio", "Zeca", "Ana"]);
  });
});

describe("etapas da arena", () => {
  it("o 2x2 tem a etapa da dupla; duelo e guilda não", () => {
    assert.deepEqual(etapasDaArena("dupla"), ["formato", "modo", "dupla", "adversarios", "confirmar"]);
    assert.deepEqual(etapasDaArena("solo"), ["formato", "modo", "adversarios", "confirmar"]);
    assert.deepEqual(etapasDaArena("guilda"), ["formato", "modo", "adversarios", "confirmar"]);
  });

  it("a vaga leva à etapa que a preenche", () => {
    assert.equal(etapaDaVaga({ lado: "aliado", indice: 0 }), "dupla");
    assert.equal(etapaDaVaga({ lado: "adversario", indice: 1 }), "adversarios");
  });

  it("diz o que falta em cada etapa", () => {
    assert.equal(faltaNaEtapaDaArena("modo", novo()), null);
    assert.equal(faltaNaEtapaDaArena("adversarios", novo()), "Escolha um adversário.");
    assert.equal(faltaNaEtapaDaArena("adversarios", novo({ adversarios: ["x"] })), null);
    assert.equal(faltaNaEtapaDaArena("dupla", novo({ formato: "dupla" })), "Escolha sua dupla.");
    assert.equal(faltaNaEtapaDaArena("adversarios", novo({ formato: "dupla", adversarios: ["x"] })), "Escolha mais um adversário.");
    assert.equal(faltaNaEtapaDaArena("adversarios", novo({ formato: "dupla" })), "Escolha mais dois adversários.");
    assert.equal(faltaNaEtapaDaArena("adversarios", novo({ formato: "guilda" })), "Escolha a guilda rival.");
    assert.equal(faltaNaEtapaDaArena("adversarios", novo({ formato: "guilda", guildaRival: "g2" })), null);
  });
});

describe("partida rápida nas vagas vazias", () => {
  const colegas = [
    { alunoId: "on", online: true },
    { alunoId: "off1", online: false },
    { alunoId: "off2", online: false },
  ];

  it("mantém a dupla e o adversário escolhido e completa o que falta, online primeiro", () => {
    const r = sortearVagasVazias(novo({ formato: "dupla", aliado: "off1", adversarios: [] }), colegas, [], () => 0);
    assert.equal(r.aliado, "off1");
    assert.deepEqual(r.adversarios, ["on", "off2"]);
    const r2 = sortearVagasVazias(novo({ formato: "dupla", aliado: "on", adversarios: ["off2"] }), colegas, [], () => 0);
    assert.deepEqual(r2.adversarios, ["off2", "off1"]);
  });

  it("no duelo com a vaga cheia não troca ninguém", () => {
    assert.deepEqual(sortearVagasVazias(novo({ adversarios: ["off1"] }), colegas, []).adversarios, ["off1"]);
  });

  it("na guilda sorteia uma rival que não é a minha, e mantém a escolhida", () => {
    assert.equal(sortearVagasVazias(novo({ formato: "guilda" }), [], [{ id: "g1" }, { id: "g2" }]).guildaRival, "g2");
    assert.equal(sortearVagasVazias(novo({ formato: "guilda", guildaRival: "g3" }), [], [{ id: "g2" }]).guildaRival, "g3");
  });
});

describe("etapas do desafio da guilda", () => {
  it("o parceiro só aparece na dupla", () => {
    assert.deepEqual(etapasDoDesafioDaGuilda("guilda"), ["quem", "pontuacao", "dificuldade", "consequencia", "confirmar"]);
    assert.ok(etapasDoDesafioDaGuilda("dupla").includes("parceiro"));
  });

  it("evento só com evento aberto", () => {
    const todas = [{ chave: "treino" as const }, { chave: "ranqueada" as const }, { chave: "evento" as const }];
    assert.deepEqual(consequenciasDisponiveis(todas, false).map((c) => c.chave), ["treino", "ranqueada"]);
    assert.equal(consequenciasDisponiveis(todas, true).length, 3);
  });
});

describe("etapas da guilda", () => {
  it("nome obrigatório e perfil obrigatório só na guilda de um perfil", () => {
    assert.equal(faltaNaEtapaDaGuilda("nome", { nome: "  ", modo: "misto", perfil: null }), "Dê um nome à guilda.");
    assert.equal(faltaNaEtapaDaGuilda("composicao", { nome: "X", modo: "perfil", perfil: null }), "Escolha o perfil da guilda.");
    assert.equal(faltaNaEtapaDaGuilda("composicao", { nome: "X", modo: "misto", perfil: null }), null);
    assert.equal(faltaNaEtapaDaGuilda("composicao", { nome: "X", modo: "perfil", perfil: "seeker" }), null);
  });

  it("o perfil aparece com a inicial maiúscula", () => {
    assert.equal(rotuloDoPerfil("mastermind"), "Mastermind");
    assert.equal(rotuloDoPerfil(null), "");
  });

  it("convidar vários segue depois de uma falha e diz quem falhou", async () => {
    const chamados: string[] = [];
    const r = await convidarVarios(["a", "b", "c"], async (id) => {
      chamados.push(id);
      if (id === "b") throw new Error("guilda_cheia");
    });
    assert.deepEqual(chamados, ["a", "b", "c"]);
    assert.deepEqual(r.ok, ["a", "c"]);
    assert.deepEqual(r.falhas.map((f) => f.alunoId), ["b"]);
  });
});

describe("erro do desafio da guilda", () => {
  it("traduz o código do banco e tem uma frase para o resto", () => {
    assert.match(mensagemDoDesafioDaGuilda({ message: "guilda_sem_questoes_liberadas" }), /questões liberadas/);
    assert.equal(mensagemDoDesafioDaGuilda(new Error("rede")), "Não foi possível criar o desafio. Tente de novo.");
  });
});
