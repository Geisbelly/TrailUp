// src/components/activities/QuestionActivity.tsx
import { ContentRenderer } from '@/components/ContentRenderer';
import { getGuardianFaceImage } from '@/constants/profileImages';
import { useMetricas } from '@/context/MetricasContext';
import { useUsuario } from '@/context/SessaoContext';
import { useTrilha } from '@/context/TrilhaContext';
import { ContentBlock } from '@/interfaces/componentes_simples/IContentBlock';
import { useDesktopWeb } from '@/hooks/useDesktopWeb';
import { Color, FontFamily } from '@/styles/GlobalStyle';
import { restaApenasUmaAlternativa } from '@/utils/questionRetryPolicy';
import { normalizeContentBlock } from '@/utils/contentBlocks';
import { getProfileShellPalette } from '@/utils/profileShellTheme';
import { canShowQuestionAnswer, getQuestionPreviousAnswer, hasQuestionAttempt } from '@/utils/questionAnswerVisibility';
import { posicaoDaAlternativa } from '@/utils/posicaoDaAlternativa';
import { QuestaoAluno } from '@/models/QuestaoAluno';
import { gastarSegundaChance } from '@/services/loja/lojaService';
import { mensagemDeUso, podeResponderComCompra } from '@/services/loja/usoItem';
// Do .core: o tentativasAtividade.ts carrega o cliente do Supabase.
import { linhasDoRetorno, mensagemDaRecusa, retornoDesde } from '@/services/tentativasAtividade.core';
import { conferirNoServidor, fatorDaRegra, questaoDoBanco, responderQuestao, revelarGabarito, type RespostaCorrigida } from '@/services/questaoNoBanco';
import { EssayValidationResult, validateEssayAnswerWithAi } from '@/utils/essayValidation';
import { LIMITE_DO_ENVIO_MS, comLimiteDeTempo, enviarUmaVez, mensagemDaFalhaNaConclusao, mensagemDaFalhaNoEnvio, podeTrocarDeQuestao, resultadoAbreModal, tituloDoResultado } from '@/utils/envioDaResposta';
import { Ionicons } from '@expo/vector-icons';
import { useTempoVisivel } from '@/hooks/trilha/useTempoVisivel';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View, Platform } from 'react-native';
import { perfilVisualDoAluno } from "@/utils/brainHex";
import { shadowStyle } from "@/utils/webShadow";
import { TextoRico } from '@/components/textoRico/TextoRico';
import { BlocoDeCodigo } from '@/components/textoRico/BlocoDeCodigo';
import { formatoDoTexto } from '@/utils/textoRico/formatoTexto';
import { alternativaDaResposta, textoRicoLegivel } from '@/utils/textoRico/respostaRica';
import { avisarFalha } from '@/services/saude/medicao';
import {
  carregarGabaritos,
  corrigirNoAparelho,
  enviarFila,
  gabaritoParaMostrar,
  gabaritosEmMemoria,
  guardarNaFila,
  respostaDaAlternativa,
  respostasNaFila,
  type GabaritosObjetivos,
} from '@/services/gabaritoNoAparelho';
import { falhaDeRede, respostaProvisoria } from '@/services/gabaritoNoAparelho.core';
import { formaDaResposta, previaDaExpressao } from '@/utils/textoRico/editorDeResposta';
import { lerConfigResposta } from '@/utils/textoRico/configResposta';
import { codigoDoErroDaEdge, mensagemDoErroDaEdge, textoDoMotivo, type MotivoDaConferencia } from '@/services/conferenciaNoServidor.core';
import { EditorDeCodigo } from '@/components/resposta/EditorDeCodigo';
import { EditorNumerico } from '@/components/resposta/EditorNumerico';
import { EditorDeExpressao } from '@/components/resposta/EditorDeExpressao';

const IS_WEB = Platform.OS === "web";

type Props = {
  atividade: any;
  topicoId?: number;
  initialQuestionIndex?: number;
  onQuestionIndexChange?: (questionIndex: number) => void;
  /**
   * A tela do Tópico troca de questão pelo rodapé e pelos pontos do cabeçalho (cada questão é uma
   * página). Com isso, o "Anterior"/"Próxima" daqui some: seria uma paginação dentro da outra.
   */
  navegacaoExterna?: boolean;
  /** Quais questões já têm resposta (mesma regra da conclusão): libera a página seguinte. */
  onRespondidasChange?: (respondidas: boolean[]) => void;
  timedOut?: boolean;
  reviewMode?: boolean;
  /** Incrementa quando o aluno gasta uma segunda chance comprada. */
  novaTentativa?: number;
  /**
   * Refazendo a pedido do professor (a atividade mudou). As questões abrem como primeira
   * tentativa: sem a resposta antiga, sem trava e sem o desconto de nova tentativa.
   */
  refazendoRevisao?: boolean;
  /**
   * Nova tentativa da atividade concluída (#136, decisão de 02/11): só estas questões (ids)
   * reabrem, as que o aluno não acertou. As outras ficam como estavam e entram na nota.
   */
  questoesARefazer?: number[];
  /**
   * Tentativas que o aluno ainda nem começou (`atividade_situacao_tentativas`). Com alguma
   * sobrando, a segunda chance da loja não aparece: refazer na próxima tentativa é de graça.
   */
  tentativasLivres?: number | null;
  alunoId?: string | null;
  classeId?: number | null;
  onComplete?: (result?: {
    correto?: boolean;
    acertosPercentual?: number;
    questaoId?: number;
    atividadeId?: number;
    resposta?: string;
    tentativa?: number;
    timedOut?: boolean;
    scorePenaltyPct?: number;
    scoreAwarded?: number;
    pontuacaoMaxima?: number;
    avaliacaoMetadata?: Record<string, unknown> | null;
    completed?: boolean;
    questionIndex?: number;
  }) => void;
};

function normalizeBooleanValue(value: unknown) {
  const normalized = String(value ?? '').trim().toLowerCase();

  if (['true', 'verdadeiro', 'v', '1', 'sim', 'yes'].includes(normalized)) {
    return 'true';
  }

  if (['false', 'falso', 'f', '0', 'nao', 'não', 'no'].includes(normalized)) {
    return 'false';
  }

  return null;
}

function isTrueFalseType(value: unknown) {
  const normalized = String(value ?? '').trim().toLowerCase();

  return [
    'true_false',
    'true or false',
    'true_or_false',
    'truefalse',
    'verdadeiro_falso',
    'verdadeiro ou falso',
    'verdadeiro/falso',
    'booleano',
  ].includes(normalized);
}

function isFillBlankType(value: unknown) {
  const normalized = String(value ?? '').trim().toLowerCase();

  return [
    'fill_blank',
    'fili_blank',
    'fill in the blank',
    'fill-in-the-blank',
    'fillblank',
    'completar_lacuna',
    'completar lacuna',
    'lacuna',
  ].includes(normalized);
}

function isDissertativaType(value: unknown) {
  const normalized = String(value ?? '').trim().toLowerCase();
  return [
    'dissertativa',
    'aberta',
    'texto_livre',
    'ensaio',
    'essay',
    'questao_aberta',
    'questao aberta',
    'open',
    'open_ended',
    'open-ended',
    'open_text',
    'open text',
  ].includes(normalized);
}

function formatTrueFalseLabel(value: unknown) {
  const normalized = normalizeBooleanValue(value);
  if (normalized === 'true') return 'Verdadeiro';
  if (normalized === 'false') return 'Falso';
  return String(value ?? '');
}

function normalizeDisplayText(value: unknown) {
  return String(value ?? '').trim();
}

// Normalização usada apenas para comparação técnica das respostas.
function normalizeAnswerComparisonValue(value: unknown) {
  const text = normalizeDisplayText(value);
  if (!text) return '';

  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

const ANSWER_SIMILARITY_THRESHOLD = 0.82;

function normalizeStrictAnswerValue(value: unknown) {
  return normalizeAnswerComparisonValue(value)
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshteinDistance(left: string, right: string) {
  if (left === right) return 0;
  if (!left.length) return right.length;
  if (!right.length) return left.length;

  const matrix = Array.from({ length: left.length + 1 }, (_, row) =>
    Array.from({ length: right.length + 1 }, (_, col) => {
      if (row === 0) return col;
      if (col === 0) return row;
      return 0;
    })
  );

  for (let row = 1; row <= left.length; row += 1) {
    for (let col = 1; col <= right.length; col += 1) {
      const cost = left[row - 1] === right[col - 1] ? 0 : 1;
      matrix[row][col] = Math.min(
        matrix[row - 1][col] + 1,
        matrix[row][col - 1] + 1,
        matrix[row - 1][col - 1] + cost
      );
    }
  }

  return matrix[left.length][right.length];
}

function normalizedLevenshteinSimilarity(left: string, right: string) {
  const maxLength = Math.max(left.length, right.length);
  if (maxLength === 0) return 1;
  const distance = levenshteinDistance(left, right);
  return 1 - distance / maxLength;
}

function isTextAnswerEquivalent(input: unknown, expected: unknown) {
  const normalizedInput = normalizeStrictAnswerValue(input);
  const normalizedExpected = normalizeStrictAnswerValue(expected);

  if (!normalizedInput || !normalizedExpected) return false;
  if (normalizedInput === normalizedExpected) return true;

  if (
    (normalizedInput.includes(normalizedExpected) ||
      normalizedExpected.includes(normalizedInput)) &&
    Math.min(normalizedInput.length, normalizedExpected.length) >= 4
  ) {
    return true;
  }

  return (
    normalizedLevenshteinSimilarity(normalizedInput, normalizedExpected) >=
    ANSWER_SIMILARITY_THRESHOLD
  );
}

function getAcceptedAnswers(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => getAcceptedAnswers(item));
  }

  if (value && typeof value === 'object') {
    const candidate =
      (value as any).acceptedAnswers ??
      (value as any).answers ??
      (value as any).respostas ??
      (value as any).alternativas ??
      (value as any).value;

    if (candidate != null && candidate !== value) {
      return getAcceptedAnswers(candidate);
    }
  }

  const text = String(value ?? '').trim();
  if (!text) return [];

  try {
    const parsed = JSON.parse(text);
    if (parsed !== value && (Array.isArray(parsed) || typeof parsed === 'object')) {
      return getAcceptedAnswers(parsed);
    }
  } catch {}

  return text
    .split(/\s*(?:\||;|\n)\s*/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatFillBlankStatement(value: unknown) {
  const text = String(value ?? '').trim();
  if (!text) return 'Complete a lacuna no texto abaixo.';

  return text
    .replace(/(__+|\[\s*\]|\[blank\]|\{\{blank\}\}|<blank\s*\/?>)/gi, ' ______ ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function buildBlockSignature(block: ContentBlock) {
  if (typeof block.payload === 'string') {
    return `${block.tipo}:${block.payload.trim()}`;
  }

  return `${block.tipo}:${String(
    block.payload.url ??
      block.payload.uri ??
      block.payload.src ??
      block.payload.html ??
      block.payload.markdown ??
      block.payload.texto ??
      block.payload.legenda ??
      block.id
  ).trim()}`;
}

function collectMediaCandidates(source: any) {
  const collected: any[] = [];

  const pushCandidate = (value: any, forcedType?: string) => {
    if (value == null) return;

    if (Array.isArray(value)) {
      value.forEach((entry) => pushCandidate(entry, forcedType));
      return;
    }

    if (typeof value === 'object') {
      collected.push(
        forcedType && !value.tipo && !value.mimeType
          ? { ...value, tipo: forcedType }
          : value
      );
      return;
    }

    const text = String(value).trim();
    if (!text) return;
    if (text.startsWith('{') || text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text);
        if (parsed !== value) {
          pushCandidate(parsed, forcedType);
          return;
        }
      } catch {}
    }

    collected.push(forcedType ? { tipo: forcedType, url: text } : text);
  };

  const metadata = (() => {
    const raw = source?.metadata;
    if (raw && typeof raw === 'object') {
      return raw as Record<string, unknown>;
    }
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return parsed as Record<string, unknown>;
        }
      } catch {}
    }
    return null;
  })();

  pushCandidate(source?.midia);
  pushCandidate(source?.midia_url);
  pushCandidate(source?.audio_url, 'audio');
  pushCandidate(source?.video_url, 'video');
  pushCandidate(source?.imagem_url, 'imagem');
  pushCandidate(source?.image_url, 'imagem');
  pushCandidate(source?.pdf_url, 'pdf');
  pushCandidate(source?.arquivo_url, 'documento');
  pushCandidate(source?.file_url, 'documento');
  pushCandidate(source?.document_url, 'documento');
  pushCandidate(source?.documento_url, 'documento');
  pushCandidate(source?.apresentacao_url, 'apresentacao');
  pushCandidate(source?.embed_html, 'embed');
  pushCandidate(source?.html, 'embed');
  pushCandidate(source?.midias);
  pushCandidate(source?.media);
  pushCandidate(source?.anexos);
  pushCandidate(source?.arquivos);
  pushCandidate(source?.fontes);
  pushCandidate(source?.materiais);
  pushCandidate(metadata?.midia);
  pushCandidate(metadata?.midia_url);
  pushCandidate(metadata?.audio_url, 'audio');
  pushCandidate(metadata?.video_url, 'video');
  pushCandidate(metadata?.imagem_url, 'imagem');
  pushCandidate(metadata?.image_url, 'imagem');
  pushCandidate(metadata?.pdf_url, 'pdf');
  pushCandidate(metadata?.arquivo_url, 'documento');
  pushCandidate(metadata?.file_url, 'documento');
  pushCandidate(metadata?.document_url, 'documento');
  pushCandidate(metadata?.documento_url, 'documento');
  pushCandidate(metadata?.apresentacao_url, 'apresentacao');
  pushCandidate(metadata?.embed_html, 'embed');
  pushCandidate(metadata?.html, 'embed');
  pushCandidate(metadata?.midias);
  pushCandidate(metadata?.media);
  pushCandidate(metadata?.anexos);
  pushCandidate(metadata?.arquivos);
  pushCandidate(metadata?.fontes);
  pushCandidate(metadata?.materiais);

  return collected;
}

function buildMediaBlocks(source: any, fallbackPrefix: string) {
  const seen = new Set<string>();

  return collectMediaCandidates(source)
    .map((candidate, index) => normalizeContentBlock(candidate, `${fallbackPrefix}-${index}`))
    .filter((block): block is ContentBlock => Boolean(block && block.tipo !== 'texto'))
    .filter((block) => {
      const signature = buildBlockSignature(block);
      if (seen.has(signature)) return false;
      seen.add(signature);
      return true;
    });
}

type GradingRules = {
  penalty_timeout_pct: number;
  penalty_retry_pct: number;
  penalty_answer_reveal_pct: number;
  zero_if_timeout: boolean;
  zero_if_wrong: boolean;
  zero_if_answer_revealed: boolean;
};

function clampPenalty(value: unknown, fallback: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(0, Math.min(100, parsed));
}

function parseBooleanFlag(value: unknown, fallback: boolean) {
  if (typeof value === "boolean") return value;
  return fallback;
}

export function resolveActivityGradingRules(atividade: any): GradingRules {
  const rawRules =
    atividade?.metadata?.grading_rules ??
    atividade?.metadata?.gradingRules ??
    atividade?.grading_rules ??
    null;

  return {
    penalty_timeout_pct: clampPenalty(rawRules?.penalty_timeout_pct, 20),
    penalty_retry_pct: clampPenalty(rawRules?.penalty_retry_pct, 50),
    penalty_answer_reveal_pct: clampPenalty(rawRules?.penalty_answer_reveal_pct, 80),
    zero_if_timeout: parseBooleanFlag(rawRules?.zero_if_timeout, false),
    zero_if_wrong: parseBooleanFlag(rawRules?.zero_if_wrong, false),
    zero_if_answer_revealed: parseBooleanFlag(rawRules?.zero_if_answer_revealed, false),
  };
}

function useQuestionFlag(index: number) {
  const [flags, setFlags] = useState<Record<number, boolean>>({});
  const setFlag = useCallback((action: React.SetStateAction<boolean>) => {
    setFlags((previous) => {
      const value = typeof action === 'function' ? action(!!previous[index]) : action;
      return !!previous[index] === value ? previous : { ...previous, [index]: value };
    });
  }, [index]);
  return [!!flags[index], setFlag] as const;
}

export default function QuestionActivity({
  atividade,
  onComplete,
  topicoId: topicoIdProp,
  initialQuestionIndex = 0,
  onQuestionIndexChange,
  navegacaoExterna = false,
  onRespondidasChange,
  timedOut = false,
  reviewMode = false,
  novaTentativa = 0,
  refazendoRevisao = false,
  questoesARefazer,
  tentativasLivres = null,
  alunoId = null,
  classeId = null,
}: Props) {
  const questoes = useMemo(() => (Array.isArray(atividade?.questoes) ? atividade.questoes : []), [atividade?.questoes]);
  const [questaoIndex, setQuestaoIndex] = useState(() => Math.min(Math.max(0, initialQuestionIndex), Math.max(0, questoes.length - 1)));
  const { usuario } = useUsuario();
  const { registrarRespostaQuestao } = useTrilha();
  const { recordAppEvent } = useMetricas();
  const modoResposta = useMemo(
    () => String(usuario?.modoResposta ?? '').toLowerCase(),
    [usuario?.modoResposta]
  );
  const isPensante = modoResposta === 'pensante';
  const isImediato = !isPensante;
  const questao = questoes[questaoIndex];
  const isPersonalizedLocal = Boolean(
    (atividade as any)?.isPersonalizedLocal || (questao as any)?.isPersonalizedLocal
  );
  const topicoId = useMemo(() => {
    const candidato = topicoIdProp ?? (atividade as any)?.topico_id ?? (atividade as any)?.topicoId;
    return candidato != null ? Number(candidato) : null;
  }, [atividade, topicoIdProp]);
  const gradingRules = useMemo(() => resolveActivityGradingRules(atividade), [atividade]);
  const aRefazer = useMemo(() => new Set(questoesARefazer ?? []), [questoesARefazer]);
  const refazendoEsta = aRefazer.has(Number(questao?.id));
  // A questão errada refeita vale o que a regra de nova tentativa do professor deixa (50% por padrão).
  const fatorRefeita = 1 - gradingRules.penalty_retry_pct / 100;
  const temTentativaLivre = tentativasLivres != null && tentativasLivres > 0;
  const respostaAnterior = getQuestionPreviousAnswer(questao, atividade);
  const perfilNome = perfilVisualDoAluno(usuario) ?? '';
  // Modal de resultado: quem fala com o aluno aqui e o guia do perfil, entao a
  // imagem e o guardiao, nao o simbolo abstrato do perfil.
  const perfilImage = getGuardianFaceImage(perfilNome);
  // Web em tela larga (#346, protótipo v4 04-topico): alternativas com o círculo de marcação à esquerda.
  const desktop = useDesktopWeb();
  const profilePalette = useMemo(
    () => getProfileShellPalette(perfilNome || null),
    [perfilNome]
  );
  // Código, numérica e expressão (spec B): editor próprio, corrigidos no servidor. Quando a questão
  // é de um desses, os outros tipos não valem, nem que a atividade diga outra coisa.
  const forma = useMemo(() => formaDaResposta(questao?.tipo, atividade?.tipo), [atividade?.tipo, questao?.tipo]);
  const configResposta = useMemo(() => lerConfigResposta(questao?.config_resposta), [questao?.config_resposta]);
  const isTrueFalseActivity = useMemo(
    () => !forma && (isTrueFalseType(atividade?.tipo) || isTrueFalseType(questao?.tipo)),
    [atividade?.tipo, forma, questao?.tipo]
  );
  const isFillBlankActivity = useMemo(
    () => !forma && (isFillBlankType(atividade?.tipo) || isFillBlankType(questao?.tipo)),
    [atividade?.tipo, forma, questao?.tipo]
  );
  const isDissertativaActivity = useMemo(
    () => !forma && (isDissertativaType(atividade?.tipo) || isDissertativaType(questao?.tipo)),
    [atividade?.tipo, forma, questao?.tipo]
  );
  // A resposta é texto digitado, não uma alternativa escolhida.
  const respostaPorTexto = isFillBlankActivity || isDissertativaActivity || forma != null;
  // Sem gabarito para revelar: a IA avalia contra critérios, e o código de referência não é resposta.
  const corrigidaPorIa = isDissertativaActivity || forma === 'codigo';
  // Questão da turma: o banco corrige, e o gabarito só chega quando o app o mostraria
  // (`20261108_01`). A personalizada local (id negativo) segue corrigida aqui, com o gabarito dela.
  const daTurma = questaoDoBanco(questao?.id, isPersonalizedLocal);
  const [gabaritosDoBanco, setGabaritosDoBanco] = useState<Record<number, string | null>>({});
  const gabaritoCarregado =
    daTurma && Object.prototype.hasOwnProperty.call(gabaritosDoBanco, Number(questao?.id));
  const gabaritoBruto: unknown = daTurma
    ? gabaritosDoBanco[Number(questao?.id)] ?? null
    : questao?.resposta_correta;
  const acceptedAnswers = useMemo(() => getAcceptedAnswers(gabaritoBruto), [gabaritoBruto]);
  const activityMediaBlocks = useMemo(
    () => buildMediaBlocks(atividade, `atividade-media-${atividade?.id ?? 'atividade'}`),
    [atividade]
  );
  const questionMediaBlocks = useMemo(
    () => buildMediaBlocks(questao, `questao-media-${questao?.id ?? questaoIndex}`),
    [questao, questaoIndex]
  );
  const mediaBlocks = useMemo(() => {
    const seen = new Set<string>();

    return [...questionMediaBlocks, ...activityMediaBlocks].filter((block) => {
      const signature = buildBlockSignature(block);
      if (seen.has(signature)) return false;
      seen.add(signature);
      return true;
    });
  }, [activityMediaBlocks, questionMediaBlocks]);
  const fillBlankPrompt = useMemo(
    () => formatFillBlankStatement(questao?.enunciado),
    [questao?.enunciado]
  );
  const alternativas = useMemo(() => {
    if (isTrueFalseActivity) {
      return ['Verdadeiro', 'Falso'];
    }

    if (isFillBlankActivity || forma) {
      return [];
    }

    const raw = questao?.alternativas ?? [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return raw.split('|').map((s) => s.trim()).filter(Boolean);
      }
    }
    return [];
  }, [forma, isFillBlankActivity, isTrueFalseActivity, questao?.alternativas]);
  const [selecionados, setSelecionados] = useState<Record<number, number | null>>({});
  const [respostasTexto, setRespostasTexto] = useState<Record<number, string>>({});
  const [stas, setStas] = useState<Record<number, 'certo' | 'errado' | null>>({});
  const [confirmados, setConfirmados] = useState<Record<number, boolean>>({});
  // Mesma regra de "respondida" que fecha a atividade (ver `onComplete`): na revisão pedida e na
  // nova tentativa, só vale o que foi respondido agora.
  const respondidas = useMemo(
    () =>
      questoes.map((item: any, idx: number) => {
        const soValeAgora = refazendoRevisao || aRefazer.has(Number(item?.id));
        return soValeAgora ? !!confirmados[idx] : item?.resposta_aluno != null || !!confirmados[idx];
      }),
    [aRefazer, confirmados, questoes, refazendoRevisao]
  );
  const respondidasChave = respondidas.map((r: boolean) => (r ? '1' : '0')).join('');
  useEffect(() => {
    onRespondidasChange?.(respondidas);
    // A chave evita avisar a cada render: o array é novo a cada cálculo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onRespondidasChange, respondidasChave]);
  const [viuRespostas, setViuRespostas] = useState<Record<number, boolean>>({});
  // Indices de alternativa ja confirmados nesta questao. Sem este registro,
  // "tentar novamente" nao tinha como saber quantas opcoes sobraram -- e em
  // Verdadeiro/Falso, que tem duas, a segunda tentativa era acerto por
  // eliminacao valendo metade dos pontos.
  const [opcoesTentadas, setOpcoesTentadas] = useState<Record<number, number[]>>({});
  const [reResponder, setReResponder] = useQuestionFlag(questaoIndex);
  const [timeoutLocked, setTimeoutLocked] = useState<Record<number, boolean>>({});
  const [mostrarResposta, setMostrarResposta] = useQuestionFlag(questaoIndex);
  const [validandoIA, setValidandoIA] = useState(false);
  // Um envio por vez: toque duplo gravava duas respostas, e a segunda valia metade.
  const enviandoRef = useRef(false);
  const [enviando, setEnviando] = useState(false);
  // Gabarito das objetivas no aparelho (decisão da autora em 24/11, `20261124_07`): múltipla
  // escolha e V/F são corrigidos na hora, e a resposta vai ao banco por trás. Questão fora dele,
  // ou sem ele, espera o banco como antes.
  const [gabaritosLocais, setGabaritosLocais] = useState<GabaritosObjetivos | null>(() =>
    gabaritosEmMemoria(alunoId, classeId)
  );
  // Respostas dadas sem rede, guardadas no aparelho até o banco recebê-las.
  const [guardadasSemRede, setGuardadasSemRede] = useState(0);
  // Envios ao banco ainda em curso: concluir a atividade espera por eles.
  const enviosEmCurso = useRef<Promise<unknown>[]>([]);
  const [, setFeedbackIA] = useState<Record<number, EssayValidationResult | null>>({});
  const [avisoCompra, setAvisoCompra] = useState<string | null>(null);
  const [gastandoCompra, setGastandoCompra] = useState(false);
  const [modalVisivel, setModalVisivel] = useState(false);
  // `rico`: a descrição leva gabarito e explicação de questão rica, e é desenhada como tal.
  const [modalInfo, setModalInfo] = useState<{ titulo: string; descricao: string; pontos?: number; acerto?: boolean; rico?: boolean }>({
    titulo: '',
    descricao: '',
    pontos: 0,
    acerto: false,
  });

  // A questão que está na tela agora. O envio é assíncrono: o resultado de uma questão pode chegar
  // com o aluno em outra, e aí não pode abrir o modal por cima dela (`resultadoAbreModal`).
  const questaoNaTela = useRef(questaoIndex);
  questaoNaTela.current = questaoIndex;
  const indiceDaTentativa = useRef(questaoIndex);
  const tentativaAplicada = useRef(0);
  indiceDaTentativa.current = questaoIndex;
  useEffect(() => {
    if (!novaTentativa || tentativaAplicada.current === novaTentativa) return;
    tentativaAplicada.current = novaTentativa;
    const indice = indiceDaTentativa.current;
    setReResponder(true);
    setMostrarResposta(false);
    setConfirmados((prev) => ({ ...prev, [indice]: false }));
    setTimeoutLocked((prev) => ({ ...prev, [indice]: false }));
  }, [novaTentativa, setMostrarResposta, setReResponder]);

  useEffect(() => {
    if (!alunoId || classeId == null) return;
    let vivo = true;
    void carregarGabaritos(alunoId, classeId).then((g) => {
      if (vivo && g) setGabaritosLocais(g);
    });
    // O que ficou na fila sem rede vai agora, e de novo a cada meio minuto com a tela aberta.
    const esvaziar = () =>
      enviarFila(alunoId)
        .catch(() => [])
        .then(() => respostasNaFila(alunoId))
        .then((fila) => {
          if (vivo) setGuardadasSemRede(fila.length);
        });
    void esvaziar();
    const relogio = setInterval(() => void esvaziar(), 30_000);
    return () => {
      vivo = false;
      clearInterval(relogio);
    };
  }, [alunoId, classeId]);

  useEffect(() => {
    const maxIndex = Math.max(0, questoes.length - 1);
    const nextIndex = Math.min(Math.max(0, initialQuestionIndex), maxIndex);
    setQuestaoIndex(nextIndex);
  }, [atividade?.id, initialQuestionIndex, questoes.length]);

  // Avisa só quando o índice muda. Com a função nas dependências, cada desenho da trilha (que passa
  // uma função nova) reenviava o índice de antes de `initialQuestionIndex` chegar: a trilha avançava
  // para a questão 2, recebia a 1 de volta, e o contador dizia "5 de 8" com a questão 1 na tela
  // (achado 9 dos testes dos jogos).
  const avisarIndiceRef = useRef(onQuestionIndexChange);
  useEffect(() => {
    avisarIndiceRef.current = onQuestionIndexChange;
  }, [onQuestionIndexChange]);
  useEffect(() => {
    avisarIndiceRef.current?.(questaoIndex);
  }, [questaoIndex]);
  // A nova tentativa começa na primeira questão a refazer.
  useEffect(() => {
    if (!questoesARefazer?.length) return;
    const primeira = questoes.findIndex((q: any) => questoesARefazer.includes(Number(q?.id)));
    if (primeira >= 0) setQuestaoIndex(primeira);
  }, [questoesARefazer, questoes]);
  const atividadeConcluidaPersistida = useMemo(() => {
    const statusConcl = String(atividade?.status ?? '').toLowerCase().includes('concl');
    const percentualConcluido = Number(atividade?.percentual_concluido ?? 0);
    return statusConcl || percentualConcluido >= 100;
  }, [atividade?.status, atividade?.percentual_concluido]);
  // Na revisão pedida pelo professor a resposta antiga não conta: a questão pode ter mudado.
  // Na nova tentativa, a questão errada também abre como nunca respondida.
  const respondidaAntes = !refazendoRevisao && !refazendoEsta && hasQuestionAttempt(questao, respostaAnterior);
  const scrollRef = useRef<ScrollView | null>(null)
  const segundosNaQuestao = useTempoVisivel(`${atividade?.id}:${questao?.id}:${questaoIndex}`);

  useEffect(() => {
    if (reviewMode && respondidaAntes && atividadeConcluidaPersistida && !reResponder) {
      setConfirmados((prev) => ({ ...prev, [questaoIndex]: true }));
      setMostrarResposta(isImediato);
      setViuRespostas((prev) => ({ ...prev, [questaoIndex]: isImediato || !!prev[questaoIndex] }));
    }
  }, [reviewMode, respondidaAntes, atividadeConcluidaPersistida, questaoIndex, isImediato, reResponder, setMostrarResposta]);

  const checkResposta = useCallback((alt: any, idx: number) => {
    if (isDissertativaActivity) {
      const respostaDigitada = normalizeStrictAnswerValue(alt);
      if (!respostaDigitada) return false;
      const respostasCorretas = acceptedAnswers
        .map((answer) => normalizeStrictAnswerValue(answer))
        .filter(Boolean);

      if (!respostasCorretas.length) {
        return true;
      }

      return respostasCorretas.some((answer) =>
        isTextAnswerEquivalent(respostaDigitada, answer)
      );
    }

    const correto = questao?.resposta_correta
    if (correto == null) return false

    if (isFillBlankActivity || forma === 'numerica' || forma === 'expressao') {
      const respostaDigitada = normalizeStrictAnswerValue(alt);
      const respostasCorretas = acceptedAnswers
        .map((answer) => normalizeStrictAnswerValue(answer))
        .filter(Boolean);

      if (!respostaDigitada || !respostasCorretas.length) return false;
      return respostasCorretas.some((answer) =>
        isTextAnswerEquivalent(respostaDigitada, answer)
      );
    }

    if (isTrueFalseActivity) {
      const altBool = normalizeBooleanValue(alt) ?? (idx === 0 ? 'true' : idx === 1 ? 'false' : null)
      const corretoBool = normalizeBooleanValue(correto)
      if (altBool && corretoBool) return altBool === corretoBool
    }

    // Gabarito como texto da alternativa, letra (A/B/C...) ou índice, nessa ordem: com uma
    // alternativa chamada "B", o gabarito "B" é ela, não a 2ª (`posicaoDaAlternativa`).
    const norm = (v: any) => String(v ?? '').trim().toLowerCase()
    if (norm(alt) === norm(correto)) return true
    const posicaoCerta = posicaoDaAlternativa(alternativas, correto)
    return posicaoCerta >= 0 && posicaoCerta === idx
  }, [acceptedAnswers, alternativas, forma, isDissertativaActivity, isFillBlankActivity, isTrueFalseActivity, questao?.resposta_correta])

  useEffect(() => {
    if (reResponder || !respondidaAntes || respostaAnterior == null) return;

    if (respostaPorTexto) {
      const respostaTxt = String(respostaAnterior);
      setRespostasTexto((prev) =>
        prev[questaoIndex] === respostaTxt ? prev : { ...prev, [questaoIndex]: respostaTxt }
      );
      if (atividadeConcluidaPersistida) {
        const acertou = daTurma ? questao?.correta_aluno === true : checkResposta(respostaTxt, -1);
        setStas((prev) => ({ ...prev, [questaoIndex]: acertou ? 'certo' : 'errado' }));
      }
      return;
    }

    // Texto antes da letra, como na conferência (`posicaoDaAlternativa`).
    const idx = isTrueFalseActivity
      ? alternativas.findIndex((alt, i) => {
          const respostaBool = normalizeBooleanValue(respostaAnterior)
          const altBool = normalizeBooleanValue(alt) ?? (i === 0 ? 'true' : i === 1 ? 'false' : null)
          return respostaBool != null && altBool === respostaBool
        })
      : posicaoDaAlternativa(alternativas, respostaAnterior);
    if (idx >= 0) {
      setSelecionados((prev) => ({ ...prev, [questaoIndex]: idx }));
      if (atividadeConcluidaPersistida) {
        const acertou = daTurma ? questao?.correta_aluno === true : checkResposta(alternativas[idx], idx);
        setStas((prev) => ({ ...prev, [questaoIndex]: acertou ? 'certo' : 'errado' }));
      }
    }
  }, [
    daTurma,
    questao?.correta_aluno,
    respondidaAntes,
    respostaAnterior,
    alternativas,
    checkResposta,
    respostaPorTexto,
    isTrueFalseActivity,
    questaoIndex,
    atividadeConcluidaPersistida,
    reResponder,
  ]);

  useEffect(() => {
    if (confirmados[questaoIndex] || stas[questaoIndex] || respondidaAntes) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  }, [confirmados, stas, respondidaAntes, questaoIndex]);

  const jaTemTentativa = respondidaAntes || !!confirmados[questaoIndex];
  const respostasVisiveis = canShowQuestionAnswer({
    attempted: respondidaAntes,
    confirmed: !!confirmados[questaoIndex],
    retrying: reResponder,
    immediate: isImediato,
    requested: mostrarResposta,
    reviewing: reviewMode && atividadeConcluidaPersistida,
  });
  const mostrarRespostaAluno = respostasVisiveis && (respostaAnterior != null || questao?.resposta_aluno);
  const podeVerGabarito = respostasVisiveis;
  // Antes do `return` sem questão: é hook. Gabarito visível que ainda não chegou (revisão, "ver gabarito" no modo pensante): pede ao
  // banco, que grava a revelação. Falha vira "sem gabarito" para não repetir o pedido.
  const questaoIdDaTurma = daTurma ? Number(questao?.id) : null;
  const jaRespondeuEsta = respondidaAntes || !!confirmados[questaoIndex];
  useEffect(() => {
    if (questaoIdDaTurma == null || corrigidaPorIa || !podeVerGabarito) return;
    if (gabaritoCarregado || !jaRespondeuEsta) return;
    let vivo = true;
    revelarGabarito(questaoIdDaTurma)
      .then((r) => {
        if (vivo) setGabaritosDoBanco((prev) => ({ ...prev, [questaoIdDaTurma]: r.respostaCorreta }));
      })
      .catch((err) => {
        avisarFalha("questao/gabarito", '[QuestionActivity] Falha ao buscar o gabarito:', err);
        if (vivo) setGabaritosDoBanco((prev) => ({ ...prev, [questaoIdDaTurma]: null }));
      });
    return () => {
      vivo = false;
    };
  }, [questaoIdDaTurma, corrigidaPorIa, podeVerGabarito, gabaritoCarregado, jaRespondeuEsta]);

  if (!questao) {
    return (
      <View style={{ padding: 12 }}>
        <Text style={{ color: profilePalette.text, fontFamily: FontFamily.interMedium }}>
          Nenhuma questão disponível para esta atividade.
        </Text>
      </View>
    )
  }

  const bloqueioEdicaoPersistida = !reResponder && (
    (atividadeConcluidaPersistida && respondidaAntes) || !!confirmados[questaoIndex]
  );
  const selectedOption = selecionados[questaoIndex] ?? null;
  const statusAtual = respostasVisiveis ? stas[questaoIndex] : null;
  const viuRespostaAntes = !!viuRespostas[questaoIndex];
  // Dissertativa e lacuna nao tem alternativas (length 0), entao a regra so
  // vale de duas opcoes para cima.
  const restaApenasUmaOpcao = restaApenasUmaAlternativa(
    alternativas.length,
    opcoesTentadas[questaoIndex] ?? [],
    Number((questao as any)?.ultima_tentativa ?? 0)
  );
  const blockedByTimeout = !!timeoutLocked[questaoIndex];
  const respostaTextoAtual = String(respostasTexto[questaoIndex] ?? '');
  const podeConfirmar =
    !blockedByTimeout &&
    !bloqueioEdicaoPersistida &&
    (respostaPorTexto
      ? respostaTextoAtual.trim().length > 0
      : selecionados[questaoIndex] != null);
  // Questão rica (spec A): enunciado, alternativas, gabarito e explicação em markdown com fórmula e
  // código. Na múltipla, o app manda a LETRA e o banco confere pela posição (`20261108_03`).
  const rica = formatoDoTexto(questao?.formato_texto) === 'rico';
  const multiplaRica = rica && !isTrueFalseActivity && !respostaPorTexto;
  const respostaAnteriorExibida =
    respostaAnterior != null
      ? isTrueFalseActivity
        ? formatTrueFalseLabel(respostaAnterior)
        : forma === 'expressao'
        ? previaDaExpressao(String(respostaAnterior))
        : isFillBlankActivity || forma
        ? String(respostaAnterior)
        : multiplaRica
        ? alternativaDaResposta(respostaAnterior, alternativas)
        : String(respostaAnterior)
      : null;
  const gabaritoExibido =
    isDissertativaActivity
      ? "Avaliação manual"
      : forma === 'codigo'
      ? null
      : isFillBlankActivity
      ? acceptedAnswers.length > 0
        ? acceptedAnswers.join(' ou ')
        : null
      : gabaritoBruto != null
      ? isTrueFalseActivity
        ? formatTrueFalseLabel(gabaritoBruto)
        : forma === 'expressao'
        ? previaDaExpressao(String(gabaritoBruto))
        : String(gabaritoBruto)
      : null;
  // A expressão é LaTeX: resposta e gabarito saem desenhados, mesmo em questão sem a marca de rica.
  const exibicaoRica = rica || forma === 'expressao';
  const mostraRespostaDoAluno = Boolean(mostrarRespostaAluno) && respostaAnteriorExibida != null;
  const mostraGabarito = podeVerGabarito && gabaritoExibido != null;
  // Texto simples (nem código nem fórmula): resposta e gabarito cabem numa linha.
  const retornoEmUmaLinha = forma !== 'codigo' && !exibicaoRica;

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={{ padding: 12, paddingBottom: 32, gap: 8 }}
      keyboardShouldPersistTaps="handled"
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
    >
      {rica && !isFillBlankActivity ? (
        <View style={{ marginBottom: 8 }}>
          <TextoRico
            texto={questao.enunciado}
            formato="rico"
            estilo={{ fontSize: 20, fontWeight: 'bold', color: profilePalette.text }}
            paleta={profilePalette}
          />
        </View>
      ) : (
        <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8, color: profilePalette.text }}>
          {isFillBlankActivity ? 'Complete a lacuna do texto' : questao.enunciado}
        </Text>
      )}

      <Text style={{ color: profilePalette.textSubtle, fontFamily: FontFamily.interMedium, marginBottom: 4 }}>
        Questão {questaoIndex + 1} de {questoes.length}
      </Text>

      {mediaBlocks.length > 0 ? (
        <View
          style={{
            marginTop: 2,
            marginBottom: 6,
            padding: 12,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: profilePalette.border,
            backgroundColor: profilePalette.surface,
          }}
        >
          <ContentRenderer blocks={mediaBlocks} />
        </View>
      ) : null}

      {isTrueFalseActivity && (
        <View
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 999,
            backgroundColor: profilePalette.accentMuted,
            borderWidth: 1,
            borderColor: profilePalette.border,
            marginBottom: 4,
          }}
        >
          <Ionicons name="shuffle-outline" size={16} color={profilePalette.accent} />
          <Text style={{ color: profilePalette.text, fontFamily: FontFamily.interMedium }}>
            Verdadeiro ou falso
          </Text>
        </View>
      )}

      {isFillBlankActivity && (
        <View
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 999,
            backgroundColor: profilePalette.accentMuted,
            borderWidth: 1,
            borderColor: profilePalette.border,
            marginBottom: 4,
          }}
        >
          <Ionicons name="create-outline" size={16} color={profilePalette.accent} />
          <Text style={{ color: profilePalette.text, fontFamily: FontFamily.interMedium }}>
            Completar lacuna
          </Text>
        </View>
      )}

      {isPensante && (
        <Text style={{ color: profilePalette.textSubtle, fontFamily: FontFamily.interMedium }}>
          Modo de resposta: pensante (o gabarito fica oculto até você optar por vê-lo).
        </Text>
      )}

      {isPersonalizedLocal && (
        <Text style={{ color: profilePalette.textSubtle, fontFamily: FontFamily.interMedium }}>
          Esta atividade personalizada segue o fluxo oficial do módulo e registra seu progresso.
        </Text>
      )}

      {isFillBlankActivity && (
        <View style={{ gap: 10, marginTop: 6 }}>
          <View
            style={{
              padding: 16,
              borderRadius: 14,
              backgroundColor: profilePalette.surfaceElevated,
              borderWidth: 1,
              borderColor: profilePalette.border,
            }}
          >
            <TextoRico
              texto={fillBlankPrompt}
              formato={rica ? 'rico' : 'texto'}
              estilo={{
                color: profilePalette.text,
                fontFamily: FontFamily.interMedium,
                fontSize: 16,
                lineHeight: 24,
              }}
              paleta={profilePalette}
            />
          </View>

          <View
            style={{
              padding: 16,
              borderRadius: 14,
              backgroundColor: profilePalette.surface,
              borderWidth: 1,
              borderColor: profilePalette.border,
              gap: 8,
            }}
          >
            <Text style={{ color: profilePalette.text, fontFamily: FontFamily.interMedium }}>
              Sua resposta
            </Text>

            <TextInput
              value={respostaTextoAtual}
              onChangeText={(text) => {
                if (bloqueioEdicaoPersistida) return;
                setRespostasTexto((prev) => ({ ...prev, [questaoIndex]: text }));
                setStas((prev) => ({ ...prev, [questaoIndex]: null }));
                setConfirmados((prev) => ({ ...prev, [questaoIndex]: false }));
                setTimeoutLocked((prev) => ({ ...prev, [questaoIndex]: false }));
              }}
              editable={!bloqueioEdicaoPersistida}
              placeholder="Digite a palavra ou expressao"
              placeholderTextColor={profilePalette.textSubtle}
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                minHeight: 52,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                backgroundColor: profilePalette.background,
                borderWidth: 1,
                borderColor: profilePalette.border,
                color: profilePalette.text,
                fontFamily: FontFamily.interMedium,
                fontSize: 16,
              }}
            />

            <Text
              style={{
                color: profilePalette.textSubtle,
                fontFamily: FontFamily.interMedium,
                fontSize: 12,
                lineHeight: 18,
              }}
            >
              Digite a palavra ou expressao que completa o texto.
            </Text>
          </View>
        </View>
      )}

      {isDissertativaActivity && (
        <View style={{ gap: 10, marginTop: 6 }}>
          <View style={{
            padding: 16, borderRadius: 14,
            backgroundColor: profilePalette.surface,
            borderWidth: 1, borderColor: profilePalette.border, gap: 8,
          }}>
            <Text style={{ color: profilePalette.text, fontFamily: FontFamily.interMedium }}>
              Sua resposta
            </Text>
            <TextInput
              multiline
              value={respostaTextoAtual}
              onChangeText={(text) => {
                if (bloqueioEdicaoPersistida) return;
                setRespostasTexto((prev) => ({ ...prev, [questaoIndex]: text }));
                setStas((prev) => ({ ...prev, [questaoIndex]: null }));
                setConfirmados((prev) => ({ ...prev, [questaoIndex]: false }));
                setTimeoutLocked((prev) => ({ ...prev, [questaoIndex]: false }));
              }}
              editable={!bloqueioEdicaoPersistida}
              placeholder="Digite sua resposta..."
              placeholderTextColor={profilePalette.textSubtle}
              style={{
                minHeight: 120,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                backgroundColor: profilePalette.background,
                borderWidth: 1,
                borderColor: profilePalette.border,
                color: profilePalette.text,
                fontFamily: FontFamily.interMedium,
                fontSize: 16,
                textAlignVertical: 'top',
              }}
            />
          </View>
        </View>
      )}

      {forma ? (
        <View
          style={{
            marginTop: 6,
            padding: 16,
            borderRadius: 14,
            backgroundColor: profilePalette.surface,
            borderWidth: 1,
            borderColor: profilePalette.border,
          }}
        >
          {(() => {
            const aoMudar = (text: string) => {
              if (bloqueioEdicaoPersistida) return;
              setRespostasTexto((prev) => ({ ...prev, [questaoIndex]: text }));
              setStas((prev) => ({ ...prev, [questaoIndex]: null }));
              setConfirmados((prev) => ({ ...prev, [questaoIndex]: false }));
              setTimeoutLocked((prev) => ({ ...prev, [questaoIndex]: false }));
            };
            const comum = { valor: respostaTextoAtual, onChange: aoMudar, editavel: !bloqueioEdicaoPersistida, paleta: profilePalette };
            if (forma === 'codigo') return <EditorDeCodigo {...comum} linguagem={configResposta.linguagem} />;
            if (forma === 'numerica') return <EditorNumerico {...comum} dimensao={configResposta.dimensao} />;
            return <EditorDeExpressao {...comum} variaveis={configResposta.variaveis} />;
          })()}
        </View>
      ) : null}

      {!respostaPorTexto && alternativas.map((alt, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => {
            if (bloqueioEdicaoPersistida) return;
            setSelecionados((prev) => ({ ...prev, [questaoIndex]: i }));
            setStas((prev) => ({ ...prev, [questaoIndex]: null }));
            setConfirmados((prev) => ({ ...prev, [questaoIndex]: false }));
            setTimeoutLocked((prev) => ({ ...prev, [questaoIndex]: false }));
          }}
          style={(() => {
            const isSelected = selectedOption === i;
            const selectedBackground =
              statusAtual === 'certo'
                ? 'rgba(34, 197, 94, 0.18)'
                : statusAtual === 'errado'
                ? 'rgba(239, 68, 68, 0.16)'
                : profilePalette.accentMuted;
            const selectedBorder =
              statusAtual === 'certo'
                ? '#22c55e'
                : statusAtual === 'errado'
                ? '#ef4444'
                : profilePalette.accent;

            if (desktop) {
              // Uma questão por página (tela do Tópico): alternativa mais baixa para a
              // questão caber sem rolar.
              return {
                paddingVertical: 10,
                paddingHorizontal: 14,
                marginTop: 8,
                backgroundColor: isSelected ? selectedBackground : profilePalette.surface,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: isSelected ? selectedBorder : profilePalette.border,
                flexDirection: 'row' as const,
                alignItems: 'center' as const,
                gap: 12,
              };
            }

            return {
              padding: 12,
              marginTop: 6,
              backgroundColor: isSelected ? selectedBackground : profilePalette.surface,
              borderRadius: 10,
              borderWidth: isSelected ? 2 : 1,
              borderColor: isSelected ? selectedBorder : profilePalette.border,
              ...shadowStyle({ color: '#000', offset: { width: 0, height: 2 }, opacity: 0.08, radius: 4 }, IS_WEB),
              flexDirection: isTrueFalseActivity ? 'row' : 'column',
              alignItems: isTrueFalseActivity ? 'center' : undefined,
              gap: isTrueFalseActivity ? 12 : undefined,
            };
          })()}
          accessibilityRole="radio"
          accessibilityState={{ checked: selectedOption === i }}
          accessibilityLabel={rica ? textoRicoLegivel(alt) : alt}
        >
          {isTrueFalseActivity ? (
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor:
                  i === 0 ? 'rgba(34, 197, 94, 0.16)' : 'rgba(239, 68, 68, 0.16)',
              }}
            >
              <Ionicons
                name={i === 0 ? 'checkmark-circle' : 'close-circle'}
                size={22}
                color={i === 0 ? '#22c55e' : '#ef4444'}
              />
            </View>
          ) : desktop ? (
            // Círculo de marcação do protótipo: vazio, preenchido ao escolher e com ✓/✗ depois de confirmar.
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                borderWidth: 2,
                alignItems: 'center',
                justifyContent: 'center',
                borderColor:
                  selectedOption !== i
                    ? profilePalette.borderStrong
                    : statusAtual === 'certo'
                    ? '#22c55e'
                    : statusAtual === 'errado'
                    ? '#ef4444'
                    : profilePalette.accent,
                backgroundColor:
                  selectedOption !== i
                    ? 'transparent'
                    : statusAtual === 'certo'
                    ? '#22c55e'
                    : statusAtual === 'errado'
                    ? '#ef4444'
                    : profilePalette.accent,
              }}
            >
              {selectedOption === i && (statusAtual === 'certo' || statusAtual === 'errado') ? (
                <Ionicons name={statusAtual === 'certo' ? 'checkmark' : 'close'} size={14} color={profilePalette.background} />
              ) : null}
            </View>
          ) : null}

          <View style={{ flex: 1, gap: isTrueFalseActivity ? 2 : 0 }}>
            {rica && !isTrueFalseActivity ? (
              <TextoRico
                texto={String(alt ?? '')}
                formato="rico"
                estilo={{ color: profilePalette.text, fontFamily: FontFamily.interMedium, fontSize: 14 }}
                paleta={profilePalette}
              />
            ) : (
              <Text style={{ color: profilePalette.text, fontFamily: FontFamily.interMedium }}>
                {alt}
              </Text>
            )}

            {isTrueFalseActivity ? (
              <Text
                style={{
                  color: profilePalette.textSubtle,
                  fontFamily: FontFamily.interMedium,
                  fontSize: 12,
                }}
              >
                {i === 0
                  ? 'Marque se a afirmação estiver correta.'
                  : 'Marque se a afirmação estiver incorreta.'}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        disabled={!podeConfirmar || validandoIA || enviando}
        onPress={() => void enviarUmaVez(enviandoRef, async () => {
          const escolhido = selecionados[questaoIndex];
          const respostaDigitada = respostaTextoAtual.trim();
          if (!podeConfirmar || validandoIA) return;

          // O código vai como foi escrito: recuo e linha em branco fazem parte da resposta.
          const respostaSelecionada = forma === 'codigo'
            ? respostaTextoAtual.replace(/\s+$/, '')
            : respostaPorTexto
            ? respostaDigitada
            : // A mesma regra das candidatas de `questao_gabaritos_offline` (letra na múltipla rica).
              respostaDaAlternativa({
                alternativas,
                indice: escolhido,
                rica: multiplaRica,
                verdadeiroOuFalso: isTrueFalseActivity,
              });
          const tempoGastoSeg = segundosNaQuestao();

          // Dissertativa: valida por IA (contexto do enunciado + gabarito do
          // professor) em vez de comparar texto/similaridade — perguntas
          // abertas nao tem uma unica resposta "certa" pra comparar.
          // Em erro de rede/funcao fora do ar, cai pro checkResposta local
          // (comparacao de texto) pra nao travar o fluxo do aluno.
          let acertou: boolean;
          let acertosPercentBase = 100;
          let resultadoIA: EssayValidationResult | null = null;
          // Questão da turma: o banco corrige, pontua e grava (`20261108_01`). A dissertativa vai
          // à IA com o id (a resposta esperada fica no servidor); sem a IA, a mesma RPC compara
          // o texto com a tolerância de sempre.
          let corrigida: RespostaCorrigida | null = null;
          let motivoDaConferencia: MotivoDaConferencia | null = null;
          if (daTurma && forma) {
            // Spec B: só o servidor corrige, e `questao_responder` recusa estes tipos. Sem a edge,
            // a resposta não foi gravada, e o aluno fica sabendo em vez de ver um "errado" inventado.
            const questaoId = Number(questao.id);
            setValidandoIA(forma === 'codigo');
            try {
              if (forma === 'codigo') {
                resultadoIA = await validateEssayAnswerWithAi({
                  questaoId,
                  tempoGastoSeg,
                  enunciado: String(questao?.enunciado ?? ''),
                  respostaAluno: respostaSelecionada,
                });
                if (!resultadoIA.registro) throw new Error('correcao_sem_registro');
                corrigida = resultadoIA.registro;
                setFeedbackIA((prev) => ({ ...prev, [questaoIndex]: resultadoIA }));
              } else {
                const conferida = await comLimiteDeTempo(
                  conferirNoServidor({ questaoId, resposta: respostaSelecionada, tempoGastoSeg }),
                  LIMITE_DO_ENVIO_MS,
                  'questao_conferir_resposta',
                );
                motivoDaConferencia = conferida.motivo;
                corrigida = conferida;
              }
            } catch (error) {
              const codigo =
                (error as { codigoDaEdge?: string | null } | null)?.codigoDaEdge ?? (await codigoDoErroDaEdge(error));
              setModalInfo(mensagemDoErroDaEdge(codigo) ?? mensagemDaFalhaNoEnvio(error));
              setModalVisivel(true);
              avisarFalha("questao/servidor", '[QuestionActivity] Falha ao corrigir no servidor:', error);
              return;
            } finally {
              setValidandoIA(false);
            }
            acertou = corrigida.correta;
            acertosPercentBase = corrigida.acertosPercentual;
            const gabaritoRecebido = corrigida.respostaCorreta;
            if (corrigida.gabaritoLiberado) {
              setGabaritosDoBanco((prev) => ({ ...prev, [questaoId]: gabaritoRecebido }));
            }
          } else if (daTurma) {
            const questaoId = Number(questao.id);
            if (isDissertativaActivity && respostaDigitada) {
              setValidandoIA(true);
              try {
                resultadoIA = await validateEssayAnswerWithAi({
                  questaoId,
                  tempoGastoSeg,
                  enunciado: String(questao?.enunciado ?? ''),
                  respostaAluno: respostaDigitada,
                });
                corrigida = resultadoIA.registro;
              } catch (err) {
                avisarFalha("questao/dissertativa-ia", '[QuestionActivity] Falha ao corrigir a dissertativa por IA, corrigindo no banco:', err);
                resultadoIA = null;
              } finally {
                setValidandoIA(false);
              }
              setFeedbackIA((prev) => ({ ...prev, [questaoIndex]: corrigida ? resultadoIA : null }));
              if (!corrigida) resultadoIA = null;
            }
            const local =
              !corrigida && !respostaPorTexto && alunoId
                ? corrigirNoAparelho(gabaritosLocais, questaoId, respostaSelecionada)
                : null;
            if (!corrigida && local != null && alunoId) {
              // Objetiva com gabarito no aparelho: o resultado sai agora, e o banco, que grava a
              // nota, confirma por trás. Se discordar, vale o banco e a tela acompanha.
              const provisoria = respostaProvisoria({
                correta: local,
                viuGabarito: viuRespostaAntes,
                respondeuDeNovo: reResponder,
                novaTentativa: refazendoEsta,
                fatorDaNovaTentativa: fatorRefeita,
                pensante: isPensante,
                gabarito: gabaritoParaMostrar(gabaritosLocais?.[questaoId], alternativas),
              });
              corrigida = provisoria;
              const indice = questaoIndex;
              const aluno = alunoId;
              const pedido = { questaoId, resposta: respostaSelecionada, tempoGastoSeg };
              const naTela = () => resultadoAbreModal(indice, questaoNaTela.current);
              const envio = comLimiteDeTempo(responderQuestao(pedido), LIMITE_DO_ENVIO_MS, 'questao_responder')
                .then(async (doBanco) => {
                  if (doBanco.gabaritoLiberado) {
                    setGabaritosDoBanco((prev) => ({ ...prev, [questaoId]: doBanco.respostaCorreta }));
                  }
                  if (
                    doBanco.correta === provisoria.correta &&
                    Math.round(doBanco.acertosPercentual) === provisoria.acertosPercentual
                  ) {
                    return;
                  }
                  setStas((prev) => ({ ...prev, [indice]: doBanco.correta ? 'certo' : 'errado' }));
                  if (topicoId != null) {
                    await registrarRespostaQuestao({
                      topicoId: Number(topicoId), atividadeId: Number(atividade.id), questaoId,
                      resposta: pedido.resposta, correta: doBanco.correta,
                      acertosPercentual: Math.round(doBanco.acertosPercentual),
                      tempoGastoSeg, jaGravada: { tentativa: doBanco.tentativa },
                    }).catch(() => undefined);
                  }
                  if (doBanco.correta !== provisoria.correta && naTela()) {
                    setModalInfo({
                      titulo: doBanco.correta ? 'Resposta correta' : 'Resposta conferida',
                      descricao: doBanco.correta
                        ? 'O servidor conferiu sua resposta e ela está certa.'
                        : 'O servidor conferiu sua resposta e ela não está certa. Vale a correção do servidor.',
                      acerto: doBanco.correta,
                    });
                    setModalVisivel(true);
                  }
                })
                .catch(async (error) => {
                  if (falhaDeRede(error)) {
                    // Sem rede: a resposta fica no aparelho e vai quando a conexão voltar.
                    await guardarNaFila(aluno, { ...pedido, em: Date.now() }).catch((falha) =>
                      avisarFalha('questao/fila', '[QuestionActivity] Falha ao guardar a resposta sem rede:', falha)
                    );
                    setGuardadasSemRede((n) => n + 1);
                    return;
                  }
                  // O banco recusou (prazo, tentativas): a resposta não valeu.
                  setConfirmados((prev) => ({ ...prev, [indice]: false }));
                  setStas((prev) => ({ ...prev, [indice]: null }));
                  avisarFalha('questao/responder', '[QuestaoAluno] O banco recusou a resposta:', error);
                  setModalInfo(
                    mensagemDaRecusa(error as { message?: unknown; code?: unknown } | null) ??
                      mensagemDaFalhaNoEnvio(error)
                  );
                  setModalVisivel(true);
                });
              enviosEmCurso.current.push(envio);
            }
            if (!corrigida) {
              try {
                corrigida = await comLimiteDeTempo(
                  responderQuestao({ questaoId, resposta: respostaSelecionada, tempoGastoSeg }),
                  LIMITE_DO_ENVIO_MS,
                  'questao_responder',
                );
              } catch (error) {
                // Depois do prazo o banco recusa a resposta (20261102_04): tentar de novo não adianta.
                setModalInfo(
                  mensagemDaRecusa(error as { message?: unknown; code?: unknown } | null) ??
                    mensagemDaFalhaNoEnvio(error)
                );
                setModalVisivel(true);
                avisarFalha("questao/responder", '[QuestaoAluno] Falha ao responder pelo banco:', error);
                return;
              }
            }
            acertou = corrigida.correta;
            acertosPercentBase = corrigida.acertosPercentual;
            const gabaritoRecebido = corrigida.respostaCorreta;
            if (corrigida.gabaritoLiberado) {
              setGabaritosDoBanco((prev) => ({ ...prev, [questaoId]: gabaritoRecebido }));
            }
          } else if ((isDissertativaActivity || forma === 'codigo') && respostaDigitada) {
            setValidandoIA(true);
            try {
              resultadoIA = await validateEssayAnswerWithAi({
                enunciado: String(questao?.enunciado ?? ''),
                respostaAluno: respostaDigitada,
                respostaProfessor: acceptedAnswers[0] ?? questao?.resposta_correta ?? null,
              });
              acertou = resultadoIA.correta;
              acertosPercentBase = resultadoIA.percentual;
            } catch (err) {
              avisarFalha("questao/dissertativa-validar", '[QuestionActivity] Falha ao validar resposta dissertativa por IA, usando comparacao local:', err);
              acertou = checkResposta(respostaSelecionada, -1);
              acertosPercentBase = acertou ? 100 : 0;
            } finally {
              setValidandoIA(false);
            }
            setFeedbackIA((prev) => ({ ...prev, [questaoIndex]: resultadoIA }));
          } else {
            acertou = respostaPorTexto
              ? checkResposta(respostaSelecionada, -1)
              : checkResposta(alternativas[escolhido ?? -1], escolhido ?? -1);
            acertosPercentBase = acertou ? 100 : 0;
          }

          // O banco já aplicou o multiplicador; aqui só a questão personalizada local.
          // `viuAntes` e `repetiu` decidem também os pontos e a mensagem, mais abaixo.
          const viuAntes = corrigida ? corrigida.regra === 'viu_gabarito' : viuRespostaAntes;
          const repetiu = corrigida ? corrigida.regra === 'resposta_repetida' : reResponder;
          const acertosPercent = corrigida
            ? Math.round(corrigida.acertosPercentual)
            : acertosPercentBase <= 0
            ? 0
            : viuRespostaAntes
            ? Math.round(acertosPercentBase * 0.2)
            : reResponder
            ? Math.round(acertosPercentBase * 0.5)
            : refazendoEsta
            ? Math.round(acertosPercentBase * fatorRefeita)
            : Math.round(acertosPercentBase);
          setStas((prev) => ({ ...prev, [questaoIndex]: acertou ? 'certo' : 'errado' }));
          setConfirmados((prev) => ({ ...prev, [questaoIndex]: true }));
          if (!respostaPorTexto && escolhido != null && escolhido >= 0) {
            setOpcoesTentadas((prev) => {
              const atual = prev[questaoIndex] ?? [];
              return atual.includes(escolhido)
                ? prev
                : { ...prev, [questaoIndex]: [...atual, escolhido] };
            });
          }
          if (respostaPorTexto) {
            setRespostasTexto((prev) => ({ ...prev, [questaoIndex]: respostaSelecionada }));
          }
          setReResponder(false)
          setMostrarResposta(isImediato ? true : false)
          if (!acertou && isImediato) {
            setViuRespostas((prev) => ({ ...prev, [questaoIndex]: true }));
          }

          // atualiza referencia local para reuso no contexto/topico
          if (questao) {
            (questao as any).resposta_aluno = respostaSelecionada;
            (questao as any).ultima_tentativa = (questao as any).ultima_tentativa ? (questao as any).ultima_tentativa + 1 : 1;
            if (acertou) {
              (questao as any).status = 'concluido';
            }
          }

          const pontosBase =
            atividade?.pontos ?? atividade?.pontuacao ?? atividade?.pontuacao_maxima ?? 0;
          const respostasProjetadas = questoes.map((item: any, idx: number) => {
            if (idx === questaoIndex) {
              return {
                respondida: true,
                correta: acertou,
                acertosPercentual: acertosPercent,
                tempoGastoSeg,
              };
            }

            const statusLocal = stas[idx];
            // Refazendo a revisão, só vale o que foi respondido agora: completar a atividade com
            // a resposta de antes deixaria de fora justamente a questão que mudou. Na nova
            // tentativa, o mesmo vale para as questões erradas que ela reabriu.
            const soValeAgora = refazendoRevisao || aRefazer.has(Number((item as any)?.id));
            const acertoPersistido = soValeAgora
              ? NaN
              : Number((item as any)?.acertos_percentual ?? NaN);
            return {
              respondida: soValeAgora
                ? !!confirmados[idx]
                : (item as any)?.resposta_aluno != null || !!confirmados[idx],
              correta:
                (soValeAgora ? null : (item as any)?.correta_aluno) ??
                (statusLocal === 'certo' ? true : statusLocal === 'errado' ? false : null),
              acertosPercentual: Number.isFinite(acertoPersistido)
                ? acertoPersistido
                : statusLocal === 'certo'
                ? 100
                : statusLocal === 'errado'
                ? 0
                : 0,
            };
          });
          const respostasRegistradas = respostasProjetadas.filter(
            (item: { respondida: boolean }) => item.respondida
          );
          const atividadeCompleta =
            questoes.length <= 1 || respostasRegistradas.length >= questoes.length;
          const acertoMedioAtividade = respostasRegistradas.length
            ? Math.max(
                0,
                Math.round(
                  respostasRegistradas.reduce(
                    (sum: number, item: { acertosPercentual: number }) =>
                      sum + Number(item.acertosPercentual ?? 0),
                    0
                  ) / respostasRegistradas.length
                )
              )
            : acertosPercent;
          const atividadeCorreta = atividadeCompleta
            ? respostasRegistradas.every((item: { correta: boolean | null }) => item.correta === true)
            : acertou;
          // Do not mutate atividade.status here. The parent uses the persisted
          // status to distinguish completion from review; setting it early made
          // every first answer look like a review and skipped the database write.
          const multiplicador = !acertou
            ? 0
            : corrigida
            ? fatorDaRegra(corrigida.regra, fatorRefeita)
            : viuRespostaAntes
            ? 0.2
            : reResponder
            ? 0.5
            : refazendoEsta
            ? fatorRefeita
            : 1;
          const pontosBrutos = Math.max(
            0,
            Math.round(
              pontosBase *
                (atividadeCompleta ? acertoMedioAtividade / 100 : multiplicador)
            )
          );
          const gatilhoTimeout = timedOut;
          const gatilhoRespostaRevelada = viuAntes;
          const gatilhoReTentativa = repetiu;
          const gatilhoErro = !atividadeCorreta;
          // Sobrando uma alternativa, acertar nao demonstra nada: e' eliminacao.
          // O botao de nova tentativa some nesse caso; isto aqui e' a rede de
          // seguranca para a pontuacao, e zera em vez de apenas descontar.
          const gatilhoEliminacao = restaApenasUmaOpcao;
          // Tempo não mexe na nota, só no XP (#136, decisão de 01/11): o "no tempo" é do
          // servidor e vira bônus. `zero_if_timeout` e `penalty_timeout_pct` ficam nas regras
          // (e o gatilho no metadata), mas não tiram pontos.
          const zeradoPorRegra =
            (gradingRules.zero_if_wrong && gatilhoErro) ||
            (gradingRules.zero_if_answer_revealed && gatilhoRespostaRevelada) ||
            gatilhoEliminacao;

          let pontosGanhos = pontosBrutos;
          if (zeradoPorRegra) {
            pontosGanhos = 0;
          } else {
            if (gatilhoReTentativa && gradingRules.penalty_retry_pct > 0) {
              pontosGanhos = Math.max(
                0,
                Math.round(pontosGanhos * (1 - gradingRules.penalty_retry_pct / 100))
              );
            }
            if (gatilhoRespostaRevelada && gradingRules.penalty_answer_reveal_pct > 0) {
              pontosGanhos = Math.max(
                0,
                Math.round(pontosGanhos * (1 - gradingRules.penalty_answer_reveal_pct / 100))
              );
            }
          }

          const scorePenaltyPct =
            pontosBrutos > 0
              ? Math.max(0, Math.round((1 - pontosGanhos / pontosBrutos) * 100))
              : 0;
          const avaliacaoMetadata = {
            grading_rules: gradingRules,
            triggers: {
              timed_out: gatilhoTimeout,
              retry_used: gatilhoReTentativa,
              retry_wrong_only: aRefazer.size > 0,
              answer_revealed: gatilhoRespostaRevelada,
              wrong_answer: gatilhoErro,
              single_option_left: gatilhoEliminacao,
            },
            zeroed_by_rule: zeradoPorRegra,
            score_bruto: pontosBrutos,
            score_final: pontosGanhos,
            score_penalty_pct: scorePenaltyPct,
          };
          const explicacao =
            resultadoIA?.feedback ??
            questao?.correcao ??
            questao?.explicacao ??
            questao?.comentario ??
            questao?.justificativa ??
            questao?.feedback ??
            '';
          if (acertou) {
            const mensagemBase = !atividadeCompleta
              ? 'Sua resposta foi registrada. Avance para as próximas questões para concluir a atividade.'
              : viuAntes
              ? `Você já tinha visto o gabarito. Pontuação reduzida para ${pontosGanhos || 0} pontos (20%).`
              : timedOut
              ? // O tempo não tira nota desde a fase 2 da #136: só o bônus de XP fica de fora.
                `Você concluiu a atividade depois do tempo. A nota vale: ${pontosGanhos || 0} pontos.`
              : `Você ganhou ${pontosGanhos || 0} pontos. Continue assim!`;
            setModalInfo({
              titulo: atividadeCompleta ? 'Parabéns!' : 'Questão registrada',
              descricao: resultadoIA?.feedback
                ? `${mensagemBase}\n\n${resultadoIA.feedback}`
                : mensagemBase,
              pontos: atividadeCompleta ? pontosGanhos : 0,
              acerto: true,
              rico: rica,
            });
          } else {
            const gabaritoTxt = [
              textoDoMotivo(motivoDaConferencia),
              gabaritoExibido != null && isImediato ? `Gabarito: ${gabaritoExibido}` : null,
            ]
              .filter(Boolean)
              .join('\n\n');
            setModalInfo({
              titulo: isPensante ? 'Quer tentar de novo?' : 'Revise e tente de novo',
              descricao: isPensante
                ? 'Modo pensante ativo: mostramos apenas se está certo ou errado. Quer ver o gabarito ou tentar novamente? A nova tentativa vale metade da pontuação.'
                : `${gabaritoTxt}${gabaritoTxt && explicacao ? '\n\n' : ''}${explicacao || 'Revise o conteúdo e tente novamente.'}`,
              acerto: false,
              // Expressão é questão nova, escrita em LaTeX: o gabarito sai desenhado.
              rico: rica || forma === 'expressao',
            });
          }
          setModalInfo((atual) => ({ ...atual, titulo: tituloDoResultado(atual.titulo, questaoIndex, questoes.length) }));
          if (resultadoAbreModal(questaoIndex, questaoNaTela.current)) setModalVisivel(true);
          recordAppEvent({
            eventGroup: 'performance',
            eventName: 'question_attempt',
            topicoId,
            atividadeId: atividade?.id ? Number(atividade.id) : undefined,
            questaoId: questao?.id ? Number(questao.id) : undefined,
            itemKey: atividade?.id ? `activity:${Number(atividade.id)}` : undefined,
            attemptNumber: (questao as any)?.ultima_tentativa ?? null,
            isCorrect: acertou,
            payload: {
              acertos_percentual: acertosPercent,
              completed: atividadeCompleta,
              timed_out: timedOut,
            },
          });
          recordAppEvent({
            eventGroup: 'performance',
            eventName: acertou ? 'question_correct' : 'question_wrong',
            topicoId,
            atividadeId: atividade?.id ? Number(atividade.id) : undefined,
            questaoId: questao?.id ? Number(questao.id) : undefined,
            itemKey: atividade?.id ? `activity:${Number(atividade.id)}` : undefined,
            attemptNumber: (questao as any)?.ultima_tentativa ?? null,
            isCorrect: acertou,
          });
          if (acertou && Number((questao as any)?.ultima_tentativa ?? 0) === 1) {
            recordAppEvent({
              eventGroup: 'performance',
              eventName: 'first_try_correct',
              topicoId,
              atividadeId: atividade?.id ? Number(atividade.id) : undefined,
              questaoId: questao?.id ? Number(questao.id) : undefined,
              itemKey: atividade?.id ? `activity:${Number(atividade.id)}` : undefined,
              attemptNumber: 1,
              isCorrect: true,
            });
          }
          // Persist the answer before asking the parent to complete the activity.
          // A failed write must remain retryable, not just log in the background.
          if (corrigida) {
            // A RPC já gravou: só o estado local da trilha acompanha. Falhar aqui não desfaz a
            // resposta, então segue para a conclusão em vez de parar sem aviso.
            if (topicoId != null) {
              try {
                await registrarRespostaQuestao({
                  topicoId: Number(topicoId), atividadeId: Number(atividade.id), questaoId: Number(questao.id),
                  resposta: respostaSelecionada, correta: acertou, acertosPercentual: acertosPercent,
                  tempoGastoSeg, jaGravada: { tentativa: corrigida.tentativa },
                });
              } catch (error) {
                avisarFalha("questao/estado-local", '[QuestaoAluno] Resposta gravada, mas o estado local não acompanhou:', error);
              }
            }
          } else if (!isPersonalizedLocal && usuario?.id && questao?.id) {
            try {
              if (topicoId != null) {
                await comLimiteDeTempo(registrarRespostaQuestao({
                  topicoId: Number(topicoId), atividadeId: Number(atividade.id), questaoId: Number(questao.id),
                  resposta: respostaSelecionada, correta: acertou, acertosPercentual: acertosPercent,
                  tempoGastoSeg,
                }), LIMITE_DO_ENVIO_MS, 'registrarRespostaQuestao');
              } else {
                await comLimiteDeTempo(QuestaoAluno.registrarResposta({
                  alunoId: usuario.id, atividadeId: Number(atividade.id), questaoId: Number(questao.id),
                  resposta: respostaSelecionada, correta: acertou, acertos_percentual: acertosPercent,
                  tempo_gasto_seg: tempoGastoSeg,
                }), LIMITE_DO_ENVIO_MS, 'QuestaoAluno.registrarResposta');
              }
            } catch (error) {
              setConfirmados((prev) => ({ ...prev, [questaoIndex]: false }));
              // Depois do prazo o banco recusa a resposta (20261102_04): tentar de novo não adianta.
              setModalInfo(
                mensagemDaRecusa(error as { message?: unknown; code?: unknown } | null) ??
                  mensagemDaFalhaNoEnvio(error)
              );
              setModalVisivel(true);
              avisarFalha("questao/salvar", '[QuestaoAluno] Falha ao salvar resposta:', error);
              return;
            }
          }
          if (atividadeCompleta && enviosEmCurso.current.length) {
            // Concluir é do banco (#136) e conta as respostas gravadas: as corrigidas no aparelho
            // precisam ter chegado lá antes.
            const envios = enviosEmCurso.current;
            enviosEmCurso.current = [];
            await Promise.allSettled(envios);
          }
          const pedidoEm = Date.now();
          try {
            await onComplete?.({
              correto: atividadeCorreta,
              acertosPercentual: atividadeCompleta ? acertoMedioAtividade : acertosPercent,
              questaoId: questao?.id ? Number(questao.id) : undefined,
              atividadeId: atividade?.id ? Number(atividade.id) : undefined,
              resposta: respostaSelecionada,
              tentativa: (questao as any)?.ultima_tentativa ?? undefined,
              timedOut,
              scorePenaltyPct,
              scoreAwarded: pontosGanhos,
              pontuacaoMaxima: Number(atividade?.pontuacao_maxima ?? pontosBase ?? 0),
              avaliacaoMetadata,
              completed: atividadeCompleta,
              questionIndex: questaoIndex,
            })
          } catch (error) {
            // A resposta já está gravada; quem falhou foi concluir a atividade (rede, prazo,
            // tentativa). Antes isso sumia como promessa rejeitada e o toque parecia não fazer nada.
            avisarFalha("atividade/concluir", '[QuestionActivity] Falha ao concluir a atividade:', error);
            const recusa = mensagemDaRecusa(error as { message?: unknown; code?: unknown } | null);
            setModalInfo((atual) => ({
              ...atual,
              descricao: [atual.descricao, recusa?.descricao ?? mensagemDaFalhaNaConclusao(error)]
                .filter(Boolean)
                .join('\n\n'),
            }));
            setModalVisivel(true);
            return;
          }
          // O veredito do servidor (#136): no tempo, bônus de XP, última tentativa. Chega
          // depois que o modal já abriu, então entra no fim do texto dele.
          const retorno = atividade?.id ? retornoDesde(Number(atividade.id), pedidoEm) : null;
          const linhasDoServidor = retorno ? linhasDoRetorno(retorno) : [];
          if (linhasDoServidor.length) {
            setModalInfo((atual) => ({
              ...atual,
              descricao: [atual.descricao, linhasDoServidor.join('\n')].filter(Boolean).join('\n\n'),
            }));
          }

        }, setEnviando).catch((error) => {
          // Rede de segurança: nenhuma falha do envio fica sem aviso.
          avisarFalha("questao/confirmar", '[QuestionActivity] Falha ao confirmar a resposta:', error);
          setModalInfo(mensagemDaFalhaNoEnvio(error));
          setModalVisivel(true);
        })}
        style={{
          marginTop: 14,
          padding: 12,
          borderRadius: 10,
          backgroundColor: podeConfirmar && !validandoIA && !enviando ? profilePalette.accent : profilePalette.inactive,
          alignItems: 'center',
          opacity: podeConfirmar && !validandoIA && !enviando ? 1 : 0.5,
        }}
        accessibilityRole="button"
        accessibilityState={{ disabled: !podeConfirmar || validandoIA || enviando, busy: enviando }}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>
          {validandoIA
            ? 'Validando resposta com IA...'
            : enviando
            ? 'Enviando resposta...'
            : blockedByTimeout
            ? 'Tempo encerrado para esta tentativa'
            : 'Confirmar resposta'}
        </Text>
      </TouchableOpacity>

      {guardadasSemRede > 0 ? (
        <Text style={{ marginTop: 8, color: profilePalette.textMuted, fontFamily: FontFamily.interMedium }}>
          {guardadasSemRede === 1
            ? 'Sem conexão: 1 resposta guardada no aparelho será enviada quando a internet voltar.'
            : `Sem conexão: ${guardadasSemRede} respostas guardadas no aparelho serão enviadas quando a internet voltar.`}
        </Text>
      ) : null}

      {blockedByTimeout ? (
        <Text style={{ marginTop: 8, color: '#fca5a5', fontFamily: FontFamily.interMedium }}>
          O tempo terminou. Interaja novamente com a resposta para iniciar uma nova tentativa local.
        </Text>
      ) : null}

      {timedOut ? (
        <Text style={{ marginTop: 8, color: '#fcd34d', fontFamily: FontFamily.interMedium }}>
          Tempo encerrado para esta atividade. Se concluir agora, a nota vale; só o bônus de XP por tempo fica de fora.
        </Text>
      ) : null}

      {stas[questaoIndex] && (
        <Text
          style={{
            marginTop: 10,
            fontWeight: '700',
            color: stas[questaoIndex] === 'certo' ? '#2ecc71' : '#e74c3c',
          }}
        >
          {stas[questaoIndex] === 'certo' ? 'Resposta correta!' : 'Resposta incorreta.'}
        </Text>
      )}

      {stas[questaoIndex] && isPensante && !respostasVisiveis && (
        <Text style={{ marginTop: 6, color: profilePalette.textSubtle, fontFamily: FontFamily.interMedium }}>
          {restaApenasUmaOpcao
            ? 'Gabarito oculto. Resta uma única alternativa. Sem ver a resposta, uma segunda chance comprada reabre a questão.'
            : 'Gabarito oculto. Use o botao abaixo para ver sua resposta e o correto ou tente novamente (50% dos pontos).'}
        </Text>
      )}

      {/* Resposta e gabarito em texto simples: uma linha só, para a questão caber sem rolar. */}
      {retornoEmUmaLinha && (mostraRespostaDoAluno || mostraGabarito) ? (
        <Text style={{ marginTop: 4, color: profilePalette.textMuted, fontFamily: FontFamily.interMedium }}>
          {[
            mostraRespostaDoAluno ? `Sua ultima resposta: ${respostaAnteriorExibida}` : null,
            mostraGabarito ? `Gabarito: ${gabaritoExibido}` : null,
          ]
            .filter(Boolean)
            .join('   ·   ')}
        </Text>
      ) : null}

      {!retornoEmUmaLinha && mostraRespostaDoAluno && (
        forma === 'codigo' ? (
          <View style={{ marginTop: 6 }}>
            <Text style={{ color: profilePalette.textMuted, fontFamily: FontFamily.interMedium }}>Sua ultima resposta:</Text>
            <BlocoDeCodigo codigo={respostaAnteriorExibida} linguagem={configResposta.linguagem} paleta={profilePalette} />
          </View>
        ) : exibicaoRica ? (
          <View style={{ marginTop: 6 }}>
            <TextoRico
              texto={`Sua ultima resposta: ${respostaAnteriorExibida}`}
              formato="rico"
              estilo={{ color: profilePalette.textMuted, fontFamily: FontFamily.interMedium, fontSize: 14 }}
              paleta={profilePalette}
            />
          </View>
        ) : (
          <Text style={{ marginTop: 6, color: profilePalette.textMuted, fontFamily: FontFamily.interMedium }}>
            Sua ultima resposta: {respostaAnteriorExibida}
          </Text>
        )
      )}

      {!retornoEmUmaLinha && mostraGabarito && (
        exibicaoRica ? (
          <View style={{ marginTop: 6 }}>
            <TextoRico
              texto={`Gabarito: ${gabaritoExibido}`}
              formato="rico"
              estilo={{ color: profilePalette.textMuted, fontFamily: FontFamily.interMedium, fontSize: 14 }}
              paleta={profilePalette}
            />
          </View>
        ) : (
          <Text style={{ marginTop: 6, color: profilePalette.textMuted, fontFamily: FontFamily.interMedium }}>
            Gabarito: {gabaritoExibido}
          </Text>
        )
      )}

      {jaTemTentativa && isPensante && !respostasVisiveis && (
        <Text style={{ marginTop: 10, color: profilePalette.textSubtle, fontFamily: FontFamily.interMedium }}>
          {restaApenasUmaOpcao
            ? temTentativaLivre
              ? 'Modo pensante: resta uma única alternativa. Termine a atividade e refaça esta questão na próxima tentativa, sem custo.'
              : 'Modo pensante: resta uma única alternativa. Sem ver a resposta, use a segunda chance comprada para responder de novo.'
            : 'Modo pensante: clique para ver sua resposta e o gabarito ou tente novamente (vale metade da pontuação).'}
        </Text>
      )}

      {/* Com tentativa grátis sobrando o banco recusa o item (`tem_tentativa_livre`): nem oferece. */}
      {!temTentativaLivre && podeResponderComCompra({
        jaTentou: jaTemTentativa,
        viuResposta: viuRespostaAntes,
        respostasVisiveis,
        semTentativaLivre: restaApenasUmaOpcao,
        reabrindo: reResponder,
      }) && (
        <TouchableOpacity
          disabled={gastandoCompra || !alunoId || !classeId}
          onPress={() => {
            if (!alunoId || !classeId || gastandoCompra) return;
            setGastandoCompra(true);
            setAvisoCompra(null);
            void gastarSegundaChance(classeId, Number(atividade?.id), Number(questao?.id) || undefined)
              .then((resposta) => {
                if (!resposta.ok) {
                  setAvisoCompra(mensagemDeUso(resposta.erro));
                  return;
                }
                setSelecionados((prev) => ({ ...prev, [questaoIndex]: null }));
                setRespostasTexto((prev) => ({ ...prev, [questaoIndex]: '' }));
                setStas((prev) => ({ ...prev, [questaoIndex]: null }));
                setConfirmados((prev) => ({ ...prev, [questaoIndex]: false }));
                setTimeoutLocked((prev) => ({ ...prev, [questaoIndex]: false }));
                setReResponder(true);
                setMostrarResposta(false);
              })
              .finally(() => setGastandoCompra(false));
          }}
          style={{
            marginTop: 12,
            padding: 10,
            alignSelf: 'flex-start',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: profilePalette.accent,
            backgroundColor: profilePalette.accentMuted,
          }}
          accessibilityRole="button"
        >
          <Text style={{ color: profilePalette.accent, fontWeight: '700' }}>
            {gastandoCompra ? 'Usando a segunda chance…' : 'Responder novamente'}
          </Text>
        </TouchableOpacity>
      )}

      {avisoCompra ? (
        <Text accessibilityLiveRegion="polite" style={{ marginTop: 8, color: profilePalette.textSubtle }}>
          {avisoCompra}
        </Text>
      ) : null}

      {(respondidaAntes || confirmados[questaoIndex]) && !respostasVisiveis && !viuRespostaAntes && !restaApenasUmaOpcao && (
        <TouchableOpacity
          onPress={() => {
            setSelecionados((prev) => ({ ...prev, [questaoIndex]: null }));
            setRespostasTexto((prev) => ({ ...prev, [questaoIndex]: '' }));
            setStas((prev) => ({ ...prev, [questaoIndex]: null }));
            setConfirmados((prev) => ({ ...prev, [questaoIndex]: false }));
            setTimeoutLocked((prev) => ({ ...prev, [questaoIndex]: false }));
            setReResponder(true)
            setMostrarResposta(false)
          }}
          style={{
            marginTop: 12,
            padding: 10,
            alignSelf: 'flex-start',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: profilePalette.accent,
            backgroundColor: profilePalette.accentMuted,
          }}
          accessibilityRole="button"
        >
          <Text style={{ color: profilePalette.accent, fontWeight: '700' }}>
            {isPensante ? 'Tentar novamente (50% dos pontos)' : 'Responder novamente'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Só abre: esconder de novo não desfaz ter visto (a nota já considera) e só ocupava espaço. */}
      {jaTemTentativa && !reResponder && !mostrarResposta && (
        <TouchableOpacity
          onPress={() => {
            setMostrarResposta(true);
            setViuRespostas((prev) => ({ ...prev, [questaoIndex]: true }));
          }}
          style={{
            marginTop: 12,
            padding: 10,
            alignSelf: 'flex-start',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: profilePalette.border,
            backgroundColor: profilePalette.surface,
          }}
          accessibilityRole="button"
        >
          <Text style={{ color: profilePalette.text, fontWeight: '700' }}>
            {isPensante ? 'Ver minha resposta e gabarito' : 'Ver respostas anteriores'}
          </Text>
        </TouchableOpacity>
      )}

      {questoes.length > 1 && !navegacaoExterna && (
        <View style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 10, marginTop: 16 }}>
          <TouchableOpacity
            disabled={!podeTrocarDeQuestao({ enviando, destino: questaoIndex - 1, total: questoes.length })}
            onPress={() => {
              if (!podeTrocarDeQuestao({ enviando: enviandoRef.current, destino: questaoIndex - 1, total: questoes.length })) return;
              setQuestaoIndex((i) => Math.max(0, i - 1));
              setModalVisivel(false);
            }}
            style={{
              minWidth: 112,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: profilePalette.border,
              backgroundColor:
                questaoIndex === 0 || enviando ? profilePalette.inactive : profilePalette.surface,
            }}
            accessibilityRole="button"
            accessibilityState={{ disabled: questaoIndex === 0 || enviando }}
          >
            <Text style={{ color: profilePalette.text }}>Anterior</Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={!podeTrocarDeQuestao({ enviando, destino: questaoIndex + 1, total: questoes.length })}
            onPress={() => {
              if (!podeTrocarDeQuestao({ enviando: enviandoRef.current, destino: questaoIndex + 1, total: questoes.length })) return;
              setQuestaoIndex((i) => Math.min(questoes.length - 1, i + 1));
              setModalVisivel(false);
            }}
            style={{
              minWidth: 112,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: profilePalette.border,
              backgroundColor:
                questaoIndex === questoes.length - 1 || enviando
                  ? profilePalette.inactive
                  : profilePalette.surface,
            }}
            accessibilityRole="button"
            accessibilityState={{ disabled: questaoIndex === questoes.length - 1 || enviando }}
          >
            <Text style={{ color: profilePalette.text }}>Próxima</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal visible={modalVisivel} transparent animationType="fade" onRequestClose={() => setModalVisivel(false)}>
        <View
          style={{
            flex: 1,
          backgroundColor: `${profilePalette.background}cc`,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
          }}
        >
          <View
            style={{
              width: '100%',
              // Tela larga (#346): cartão no centro, como os outros avisos do protótipo v4.
              maxWidth: desktop ? 420 : undefined,
              backgroundColor: profilePalette.surfaceElevated,
              borderRadius: desktop ? 22 : 16,
              padding: desktop ? 26 : 20,
              borderWidth: 1,
              borderColor: desktop ? profilePalette.accent : profilePalette.borderStrong,
            }}
          >
            <View style={{ alignItems: 'center', marginBottom: 12 }}>
              <Image
                source={perfilImage}
                style={{ width: 64, height: 64, borderRadius: 32, marginBottom: 8 }}
              />
              <Text
                style={{
                  color: modalInfo.acerto ? '#2ecc71' : '#f1c40f',
                  fontSize: 18,
                  fontFamily: FontFamily.poppinsExtraBold,
                  textAlign: 'center',
                }}
              >
                {modalInfo.titulo}
              </Text>
            </View>
            <TextoRico
              texto={modalInfo.descricao}
              formato={modalInfo.rico ? 'rico' : 'texto'}
              estilo={{
                color: profilePalette.text,
                fontFamily: FontFamily.interMedium,
                fontSize: 14,
                lineHeight: 20,
                textAlign: desktop ? 'center' : undefined,
              }}
              paleta={profilePalette}
            />
            {modalInfo.pontos ? (
              <Text style={{ marginTop: 10, color: profilePalette.accent, fontFamily: FontFamily.interMedium, textAlign: desktop ? 'center' : undefined }}>
                Pontos: +{modalInfo.pontos}
              </Text>
            ) : null}
            <TouchableOpacity
              onPress={() => setModalVisivel(false)}
              style={{
                marginTop: 16,
                paddingVertical: 12,
                backgroundColor: profilePalette.accent,
                borderRadius: desktop ? 999 : 12,
                alignItems: 'center',
                alignSelf: desktop ? 'center' : undefined,
                minWidth: desktop ? 160 : undefined,
                paddingHorizontal: desktop ? 28 : undefined,
              }}
              accessibilityRole="button"
            >
              <Text style={{ color: Color.colorWhite, fontFamily: FontFamily.interMedium }}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}
