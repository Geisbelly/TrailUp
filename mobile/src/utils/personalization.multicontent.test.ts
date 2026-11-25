import assert from "node:assert/strict";
import test from "node:test";

/* eslint-disable @typescript-eslint/no-require-imports */
const supabaseModulePath = require.resolve("@/database/supabase");
(require.cache as Record<string, unknown>)[supabaseModulePath] = {
  exports: { supabase: {} },
};

const {
  aggregatePersonalizedTopicPayloads,
  buildPersonalizationContentScopeKey,
  groupPersonalizedItemsByContent,
  normalizePersonalizedTopicPayload,
  orderPersonalizationRecordsByTeacherContent,
} = require("@/utils/personalization") as typeof import("@/utils/personalization");

test("ordena e preserva um registro por conteudo na ordem docente", () => {
  const records = [
    {
      id: 20,
      conteudo_id: 126,
      updated_at: "2026-07-28T10:00:00Z",
    },
    {
      id: 10,
      conteudo_id: 125,
      updated_at: "2026-07-28T09:00:00Z",
    },
    {
      id: 11,
      conteudo_id: 125,
      updated_at: "2026-07-28T11:00:00Z",
    },
    {
      id: 9,
      conteudo_id: null,
      updated_at: "2026-07-28T12:00:00Z",
    },
  ];

  const ordered = orderPersonalizationRecordsByTeacherContent(records, [
    { id: 126, ordem: 2 },
    { id: 125, ordem: 1 },
  ]);

  assert.deepEqual(
    ordered.map((record) => record.id),
    [11, 20]
  );
});

test("agrega etapas com chaves e metadados distintos por conteudo", () => {
  const buildPayload = (recordId: number, conteudoId: number, title: string) =>
    normalizePersonalizedTopicPayload({
      record: {
        id: recordId,
        conteudo_id: conteudoId,
        ciclo_id: `cycle-${recordId}`,
        steps: [
          {
            item_key: "introducao",
            ordem: 0,
            kind: "content",
            title,
            blocks: [
              {
                id: `block-${recordId}`,
                tipo: "texto",
                payload: { texto: title },
              },
            ],
          },
        ],
        plano: {},
        materiais: {},
      },
      classeId: 32,
      topicoId: 121,
      fallbackBlocks: [],
      fallbackActivities: [],
      source: "remote",
    });

  const merged = aggregatePersonalizedTopicPayloads([
    buildPayload(11, 125, "Parte 1"),
    buildPayload(20, 126, "Parte 2"),
  ]);

  assert.ok(merged);
  assert.equal(merged.steps.length, 2);
  assert.equal(merged.primaryBlocks.length, 2);
  assert.match(
    merged.steps[0].item_key,
    /^content:125:personalization:11:/
  );
  assert.match(
    merged.steps[1].item_key,
    /^content:126:personalization:20:/
  );
  assert.equal(merged.steps[0].metadata?.conteudo_id, 125);
  assert.equal(merged.steps[1].metadata?.conteudo_id, 126);
  assert.equal(merged.steps[0].metadata?.personalizacao_id, 11);
  assert.equal(merged.steps[1].metadata?.personalizacao_id, 20);
});

test("agrupa cards pela combinacao de topico e conteudo", () => {
  const grouped = groupPersonalizedItemsByContent([
    { id: 1, topico_id: 121, conteudo_id: 125 },
    { id: 2, topico_id: 121, conteudo_id: 126 },
    { id: 3, topico_id: 121, conteudo_id: 125 },
  ]);

  assert.deepEqual(
    grouped
      .get(buildPersonalizationContentScopeKey(121, 125))
      ?.map((card) => card.id),
    [1, 3]
  );
  assert.deepEqual(
    grouped
      .get(buildPersonalizationContentScopeKey(121, 126))
      ?.map((card) => card.id),
    [2]
  );
});

test("normalizePersonalizedTopicPayload nao sintetiza apresentacao-slides quando engine_variant e immersive", () => {
  const payload = normalizePersonalizedTopicPayload({
    record: {
      id: 30,
      conteudo_id: 130,
      plano: {},
      materiais: {
        apresentacao: {
          arquivo_url: "https://cdn.exemplo/deck.html",
          metadata: { engine_variant: "immersive", status: "completed" },
          payload: {
            slides: [
              { index: 0, html: "<section>slide 0</section>" },
              { index: 1, html: "<section>slide 1</section>" },
            ],
          },
        },
      },
    },
    classeId: 32,
    topicoId: 121,
    fallbackBlocks: [],
    fallbackActivities: [],
    source: "remote",
  });

  assert.equal(payload.primaryBlocks.length, 1);
  assert.equal(payload.primaryBlocks[0].tipo, "apresentacao");
  assert.notEqual(payload.primaryBlocks[0].tipo, "apresentacao-slides");
});

test("normalizePersonalizedTopicPayload continua sintetizando apresentacao-slides sem engine_variant (formato antigo)", () => {
  const payload = normalizePersonalizedTopicPayload({
    record: {
      id: 31,
      conteudo_id: 131,
      plano: {},
      materiais: {
        apresentacao: {
          metadata: { status: "completed" },
          payload: {
            slides: [{ titulo: "Slide 1", pontos: ["a", "b"] }],
          },
        },
      },
    },
    classeId: 32,
    topicoId: 121,
    fallbackBlocks: [],
    fallbackActivities: [],
    source: "remote",
  });

  assert.equal(payload.primaryBlocks.length, 1);
  assert.equal(payload.primaryBlocks[0].tipo, "apresentacao-slides");
});

test("a ordem dos formatos nao depende do plano, e a chave de cada passo continua a de antes", () => {
  const montar = (formato: string, ritmo: string) =>
    normalizePersonalizedTopicPayload({
      record: {
        id: 40,
        conteudo_id: 140,
        formato_prioritario: formato,
        plano: { formato_prioritario: formato, ui_config: { ritmo_conteudo: ritmo } },
        materiais: {
          markdown: { payload: { texto: "Texto do conteudo" } },
          audio: {
            arquivo_url: "https://cdn.exemplo/audio.mp3",
            payload: { roteiro: "Roteiro" },
          },
        },
      },
      classeId: 32,
      topicoId: 121,
      fallbackBlocks: [],
      fallbackActivities: [],
      source: "remote",
    });

  // Ate 25/11, audio como formato do plano com ritmo acelerado punha o audio
  // na frente do texto. Agora quem reordena e so a sugestao do servidor.
  const audioAcelerado = montar("audio", "acelerado");
  const textoNormal = montar("markdown", "normal");
  assert.ok(audioAcelerado && textoNormal);

  const tiposDe = (payload: NonNullable<typeof audioAcelerado>) =>
    payload.steps.filter((step) => step.kind === "content").map((step) => step.blocks?.[0]?.tipo);
  assert.deepEqual(tiposDe(audioAcelerado), ["markdown", "audio"]);
  assert.deepEqual(tiposDe(textoNormal), ["markdown", "audio"]);

  // A chave do passo sem itemKey continua a da ordem antiga: o progresso de
  // quem ja estudou o audio como 1o passo nao vai parar no texto.
  const chaveDe = (payload: NonNullable<typeof audioAcelerado>, tipo: string) =>
    payload.steps.find((step) => step.blocks?.[0]?.tipo === tipo)?.item_key ?? "";
  assert.match(chaveDe(audioAcelerado, "audio"), /:content:1$/);
  assert.match(chaveDe(audioAcelerado, "markdown"), /:content:2$/);
  assert.match(chaveDe(textoNormal, "markdown"), /:content:1$/);
});
