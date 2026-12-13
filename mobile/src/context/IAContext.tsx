import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "react-native";
import { applyDamageToBattleState, buildBattleRuntimeKey, findStoredBattle, restoreBattleStates } from '@/utils/battleRuntime';
import { BATTLE_DIFFICULTY_RULES, type BattleDifficultyKey, type BattleDifficultyRule, normalizeBattleDifficulty } from '@/utils/batalhaRegras';
import { dimensionarBoss, type ComposicaoDoTopico } from '@/utils/vidaDoBoss';
import { aplicarFalasNoBoss, conteudoDoBoss, enfileirarCue, escolherFala, falaDoGolpe, type FalasPorConteudo } from '@/utils/bossFalas';
import { getBrainHexGuideName } from "@/constants/profileImages";
import { useUsuario } from "@/context/SessaoContext";
import {
  buildIAFeatureCopyFromText,
  buildIAItemKey,
  IABattleConfig,
  IABattleRuntimeState,
  IACharacterCue,
  IAFeatureCopy,
  IAFeatureDescriptor,
  IAFeatureKey,
  IAFeaturePatch,
  IAFeatureSelectorScope,
  IAMentalStateSnapshot,
  IAPersonalizationPatch,
  IAResolvedFeatureState,
  IATimerConfig,
  IATriggerRule,
  IATriggerSignal,
} from "@/interfaces/personalizacao/IAContracts";
import { PersonalizedTopicPayload } from "@/interfaces/personalizacao/IPersonalizedTopic";
import { perfilVisualDoAluno } from "@/utils/brainHex";
import { getBrainHexProfileCapabilities } from "@/utils/brainHexCapabilities";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { assinarModoDeCuidadoAtivo, modoDeCuidadoEstaAtivo } from "@/context/modoDeCuidado.core";

type TopicPatchState = {
  topicoId: number;
  cycleId?: string | null;
  patch: IAPersonalizationPatch | null;
};

type IARuntimeStates = {
  wrongStreaks: Record<string, number>;
  triggerCooldowns: Record<string, number>;
  suppressedUntil: Record<string, number>;
  battleStates: Record<string, IABattleRuntimeState>;
  lastSignals: IATriggerSignal[];
};

type IAResolvedFeaturesState = {
  session: Record<IAFeatureKey, IAResolvedFeatureState>;
  topics: Record<number, Record<IAFeatureKey, IAResolvedFeatureState>>;
  items: Record<string, Record<IAFeatureKey, IAResolvedFeatureState>>;
};

type BattleScope = Extract<IAFeatureSelectorScope, { scope: "topic" | "item" }>;
export type BattleVictory = { id: string; userId: string | null; state: IABattleRuntimeState; message: string };
export type IATriggerSignalListener = (signal: IATriggerSignal) => void;

type IAContextValue = {
  mentalState: IAMentalStateSnapshot;
  featureRegistry: Record<IAFeatureKey, IAFeatureDescriptor>;
  resolvedFeatures: IAResolvedFeaturesState;
  runtimeStates: IARuntimeStates;
  userPreferences: Partial<Record<IAFeatureKey, boolean>>;
  pendingCharacterCues: IACharacterCue[];
  pendingBattleVictories: BattleVictory[];
  dismissBattleVictory: (id: string) => void;
  registerTopicPayload: (payload: PersonalizedTopicPayload | null | undefined) => void;
  /** Falas geradas em lote (`boss_falas`) da turma e do perfil atuais, por conteúdo. */
  registrarFalasDoBoss: (falas: FalasPorConteudo) => void;
  setActiveTopic: (topicoId: number | null, cycleId?: string | null) => void;
  registrarComposicaoDoTopico: (
    topicoId: number,
    composicao: ComposicaoDoTopico,
    porConteudo?: Record<string, ComposicaoDoTopico>
  ) => void;
  hasFeaturePatch: (scope: IAFeatureSelectorScope, key: IAFeatureKey) => boolean;
  resolveFeature: (
    scope: IAFeatureSelectorScope,
    key: IAFeatureKey
  ) => IAResolvedFeatureState;
  emitSignal: (signal: IATriggerSignal) => void;
  subscribeToSignals: (listener: IATriggerSignalListener) => () => void;
  setUserFeaturePreference: (key: IAFeatureKey, enabled: boolean) => Promise<void>;
  dismissCharacterCue: (id: string) => void;
  pushMentorCue: (cue: {
    message: string;
    title?: string | null;
    topicoId?: number | null;
    itemKey?: string | null;
    actionLabel?: string | null;
    abrir?: boolean;
  }) => void;
  getBattleState: (scope: BattleScope) => IABattleRuntimeState | null;
  resetBattleState: (scope: BattleScope) => Promise<void>;
};

const FEATURE_KEYS: IAFeatureKey[] = [
  "activity_timer",
  "reading_timer",
  "mentor_character",
  "battle_mode",
];

const DEFAULT_MENTAL_STATE: IAMentalStateSnapshot = {
  kind: "neutral",
  intensity: 0,
  confidence: 0.5,
  source: "ai",
  reason: null,
  observedAt: null,
  expiresAt: null,
};

const DEFAULT_FEATURE_REGISTRY: Record<IAFeatureKey, IAFeatureDescriptor> = {
  activity_timer: {
    key: "activity_timer",
    label: "Temporizador de atividade",
    defaultEnabled: false,
    defaultMode: "soft",
    defaultPriority: 40,
    defaultCooldownMs: 30_000,
    supportedScopes: ["session", "topic", "item"],
    disabledMentalStates: ["overwhelmed"],
    copy: buildIAFeatureCopyFromText("Respire. O tempo acabou, mas você pode tentar novamente.", {
      speakerName: "Guia",
      actionLabel: "Continuar",
      tone: "suporte",
    }),
    timer: {
      durationSec: 90,
      warningAtSec: 20,
      timeoutAction: "nudge",
      autoStart: true,
      label: "Tempo da atividade",
    },
  },
  reading_timer: {
    key: "reading_timer",
    label: "Temporizador de leitura",
    defaultEnabled: false,
    defaultMode: "soft",
    defaultPriority: 35,
    defaultCooldownMs: 20_000,
    supportedScopes: ["session", "topic", "item"],
    disabledMentalStates: ["overwhelmed"],
    copy: buildIAFeatureCopyFromText("Seu ritmo desacelerou. Se quiser, faça uma pausa curta.", {
      speakerName: "Guia",
      actionLabel: "Entendi",
      tone: "suporte",
    }),
    timer: {
      durationSec: 240,
      warningAtSec: 45,
      timeoutAction: "suggest_break",
      autoStart: true,
      label: "Tempo sugerido de leitura",
    },
  },
  mentor_character: {
    key: "mentor_character",
    label: "Personagem mentor",
    defaultEnabled: true,
    defaultMode: "proactive",
    defaultPriority: 55,
    defaultCooldownMs: 25_000,
    supportedScopes: ["session", "topic", "item"],
    copy: buildIAFeatureCopyFromText("Estou acompanhando você. Se travar, eu apareço com uma dica.", {
      speakerName: "Guia",
      tone: "suporte",
    }),
    character: {
      speakerName: "Guia",
      style: "mentor",
    },
  },
  battle_mode: {
    key: "battle_mode",
    label: "Modo batalha",
    defaultEnabled: false,
    defaultMode: "content_enemy",
    defaultPriority: 45,
    defaultCooldownMs: 15_000,
    supportedScopes: ["session", "topic", "item"],
    disabledMentalStates: ["anxious", "overwhelmed"],
    copy: buildIAFeatureCopyFromText("Cada acerto enfraquece o inimigo do tópico.", {
      speakerName: "Guia",
      tone: "desafiador",
    }),
    battle: {
      enemy: {
        id: "sombra-do-topico",
        name: "Sombra do Tópico",
        archetype: "phantom",
        hpMax: 100,
        shieldMax: 30,
        introLine: "Eu vou cair conforme você avançar.",
        defeatLine: "Você dominou este tópico.",
        imagePrompt: "Fantasma de estudo com brilho violeta e aura etérea.",
        visual: {
          preset: "phantom",
          badgeLabel: "Boss",
          palette: {
            primaryColor: "#f97316",
            secondaryColor: "#7a8794",
            accentColor: "#fcd34d",
            hpColor: "#f97316",
            shieldColor: "#60a5fa",
            textColor: "#f8fafc",
          },
        },
      },
      damage: {
        contentComplete: 12,
        activityCorrect: 18,
        activityComplete: 24,
      },
      timing: {
        encounterDurationSec: 300,
        warningAtSec: 45,
        introDelayMs: 0,
        defeatDelayMs: 0,
      },
      victoryMessage: "Tópico dominado. O inimigo foi derrotado.",
    },
  },
};

const IAContext = createContext<IAContextValue | null>(null);

const CONTRA_ATAQUE_AVISO_MS = 10 * 60 * 1000;

function getFeaturePreferenceStorageKey(userId: string) {
  return `@trailup/ia/preferences/${userId}`;
}

function getBattleStateStorageKey(userId: string) {
  return `@trailup/ia/battles/${userId}`;
}

function getNow() {
  return Date.now();
}

function isMentalStateExpired(state?: IAMentalStateSnapshot | null) {
  if (!state?.expiresAt) return false;
  const expiresAt = new Date(state.expiresAt).getTime();
  return Number.isFinite(expiresAt) && expiresAt <= getNow();
}

function getEffectiveMentalState(state?: IAMentalStateSnapshot | null) {
  if (!state || isMentalStateExpired(state)) {
    return DEFAULT_MENTAL_STATE;
  }
  return state;
}

function buildScopeFeatureKey(scope: IAFeatureSelectorScope, key: IAFeatureKey) {
  if (scope.scope === "session") return `session:${key}`;
  if (scope.scope === "topic") return `topic:${scope.topicoId}:${key}`;
  return `item:${scope.itemKey}:${key}`;
}

function mergeCopy(base?: IAFeatureCopy | null, patch?: IAFeatureCopy | null) {
  if (!base && !patch) return null;
  return {
    ...(base ?? {}),
    ...(patch ?? {}),
  };
}

function mergeTimer(base?: IATimerConfig | null, patch?: Partial<IATimerConfig> | null) {
  if (!base && !patch) return null;
  const merged = {
    ...(base ?? {}),
    ...(patch ?? {}),
  };

  if (!merged.durationSec || merged.durationSec <= 0) return null;
  return merged as IATimerConfig;
}

function mergeBattle(base?: IABattleConfig | null, patch?: Partial<IABattleConfig> | null) {
  if (!base && !patch) return null;
  const mergedVisual = {
    ...(base?.enemy?.visual ?? {}),
    ...(patch?.enemy?.visual ?? {}),
    palette: {
      ...(base?.enemy?.visual?.palette ?? {}),
      ...(patch?.enemy?.visual?.palette ?? {}),
    },
  };
  const mergedEnemy = {
    ...(base?.enemy ?? {}),
    ...(patch?.enemy ?? {}),
    visual: Object.keys(mergedVisual).length ? mergedVisual : null,
  };

  if (!mergedEnemy.id || !mergedEnemy.name || !mergedEnemy.hpMax) {
    return null;
  }

  return {
    ...(base ?? {}),
    ...(patch ?? {}),
    enemy: mergedEnemy,
    damage: {
      ...(base?.damage ?? {}),
      ...(patch?.damage ?? {}),
    },
    timing: {
      ...(base?.timing ?? {}),
      ...(patch?.timing ?? {}),
    },
  } as IABattleConfig;
}

function inferProfileDefaultPatches(
  profileName?: string | null,
  guideName?: string | null,
  modoNome?: string | null
): IAFeaturePatch[] {
  const profile = String(profileName ?? "").trim().toLowerCase();
  const modo = String(modoNome ?? "").trim().toLowerCase();
  const patches: IAFeaturePatch[] = [];
  const capabilities = getBrainHexProfileCapabilities(profile);
  const hasSocialSignal = profile === "socializer";

  if (capabilities.hasTimer) {
    patches.push({
      key: "reading_timer",
      enabled: true,
      priority: 44,
      timer: { durationSec: 300, warningAtSec: 60 },
    });
    patches.push({
      key: "activity_timer",
      enabled: true,
      priority: 42,
      timer: { durationSec: 120, warningAtSec: 30 },
    });
  }

  if (capabilities.hasChat) {
    patches.push({
      key: "mentor_character",
      enabled: true,
      priority: hasSocialSignal ? 68 : 60,
      character: {
        speakerName: guideName,
        style: hasSocialSignal || profile === "socializer" ? "friendly" : "explorer",
      },
      copy: buildIAFeatureCopyFromText(
        hasSocialSignal
          ? "Vou priorizar a conversa para explicar personalização, progresso e estratégia sem entregar respostas."
          : "Estou acompanhando você. Se travar, eu apareço com uma dica.",
        {
          speakerName: guideName,
          tone: "suporte",
        }
      ),
    });
  }

  if (capabilities.hasBattle) {
    patches.push({
      key: "battle_mode",
      enabled: true,
      priority: 52,
    });
  }

  if (modo.includes("atividade")) {
    patches.push({
      key: "activity_timer",
      enabled: true,
      priority: 48,
    });
  }

  if (modo.includes("conteudo")) {
    patches.push({
      key: "reading_timer",
      enabled: true,
      priority: 46,
    });
  }

  return patches;
}

function deriveItemKey(signal: IATriggerSignal) {
  if (signal.itemKey) return signal.itemKey;
  if (signal.questionId != null) return buildIAItemKey("question", signal.questionId);
  if (signal.activityId != null) return buildIAItemKey("activity", signal.activityId);
  if (signal.contentId != null) return buildIAItemKey("content", signal.contentId);
  if (signal.cardId != null) return buildIAItemKey("card", signal.cardId);
  return null;
}

function buildDefaultCueId() {
  return `cue-${getNow()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * A regra efetiva do boss: a tabela por dificuldade, com vida e escudo
 * substituidos pelo dimensionamento por percurso quando ele e conhecido.
 *
 * Sem composicao (personalizacao ainda carregando, tela que nao registrou)
 * devolve a tabela crua -- o comportamento de antes, que e o unico seguro
 * quando nao se sabe o tamanho do topico. Tambem devolve a tabela crua para
 * topico sem percurso nenhum: um boss de 0 de vida ja nasceria derrotado, e
 * `applyDamageToBattleState` trata `currentHp === 0` como morto.
 */
function chaveDeComposicaoDeItem(topicoId: number, itemKey: string) {
  return `${topicoId}:${itemKey}`;
}

function dimensionarRegraDoBoss(
  difficulty: BattleDifficultyKey,
  composicao: ComposicaoDoTopico | undefined,
  profileName: string | null | undefined
): BattleDifficultyRule {
  const base = BATTLE_DIFFICULTY_RULES[difficulty];
  if (!composicao) return base;
  const dimensionado = dimensionarBoss({ composicao, dificuldade: difficulty, perfil: profileName });
  if (dimensionado.hpMax <= 0) return base;
  return { ...base, hpMax: dimensionado.hpMax, shieldMax: dimensionado.shieldMax };
}

function readSignalMetaNumber(signal: IATriggerSignal, ...keys: string[]) {
  const meta = signal.meta;
  if (!meta || typeof meta !== "object") return null;

  for (const key of keys) {
    const parsed = Number((meta as Record<string, unknown>)[key]);
    if (Number.isFinite(parsed)) return parsed;
  }

  return null;
}

function readSignalMetaPercent(signal: IATriggerSignal, ...keys: string[]) {
  const value = readSignalMetaNumber(signal, ...keys);
  if (!Number.isFinite(Number(value))) return 0;
  return Math.max(0, Math.min(100, Number(value)));
}

function resolveBattleDifficultyFromSignal(
  signal: IATriggerSignal,
  fallback?: string | null
) {
  const metaDifficulty =
    signal.meta && typeof signal.meta === "object"
      ? (signal.meta as Record<string, unknown>).moduleDifficulty
      : null;
  return normalizeBattleDifficulty(metaDifficulty ?? fallback ?? "medium");
}

function clampBattleDamage(rawDamage: number, difficulty: BattleDifficultyKey) {
  const limits = BATTLE_DIFFICULTY_RULES[difficulty].damage;
  const rounded = Math.round(Number(rawDamage) || 0);
  return Math.max(limits.min, Math.min(limits.max, rounded));
}

function getDefaultBattleDamage(signal: IATriggerSignal, config?: IABattleConfig | null) {
  const difficulty = resolveBattleDifficultyFromSignal(signal);
  const rule = BATTLE_DIFFICULTY_RULES[difficulty];
  const configDamage = config?.damage ?? null;

  if (signal.type === "content_complete") {
    const base =
      Number(configDamage?.contentComplete ?? rule.damage.contentComplete) || rule.damage.contentComplete;
    return clampBattleDamage(base, difficulty);
  }

  if (signal.type === "activity_correct") {
    const base =
      Number(configDamage?.activityCorrect ?? rule.damage.activityCorrect) || rule.damage.activityCorrect;
    const acertosPercentual = readSignalMetaPercent(signal, "acertosPercentual", "accuracyPct");
    const rawDamage = base * (0.6 + 0.8 * (acertosPercentual / 100));
    return clampBattleDamage(rawDamage, difficulty);
  }

  if (signal.type === "activity_complete") {
    const base =
      Number(configDamage?.activityComplete ?? rule.damage.activityComplete) || rule.damage.activityComplete;
    const scoreAwarded = readSignalMetaNumber(signal, "scoreAwarded", "score_awarded");
    const scoreMax = readSignalMetaNumber(signal, "scoreMax", "score_max", "pontuacaoMaxima");
    const fallbackRatio = readSignalMetaPercent(signal, "acertosPercentual", "accuracyPct") / 100;
    const scoreRatio =
      scoreAwarded != null &&
      scoreMax != null &&
      Number(scoreMax) > 0
        ? Math.max(0, Math.min(1, Number(scoreAwarded) / Number(scoreMax)))
        : fallbackRatio;
    const rawDamage = base * (0.8 + 0.6 * scoreRatio);
    return clampBattleDamage(rawDamage, difficulty);
  }

  return 0;
}

export function IAProvider({ children }: { children: React.ReactNode }) {
  const { usuario } = useUsuario();
  const [mentalState, setMentalState] = useState<IAMentalStateSnapshot | null>(null);
  const [topicPatches, setTopicPatches] = useState<Record<number, TopicPatchState>>({});
  const [activeTopicId, setActiveTopicId] = useState<number | null>(null);
  const [activeCycleId, setActiveCycleId] = useState<string | null>(null);
  const [userPreferences, setUserPreferences] = useState<Partial<Record<IAFeatureKey, boolean>>>({});
  const [pendingCharacterCues, setPendingCharacterCues] = useState<IACharacterCue[]>([]);
  const [pendingBattleVictories, setPendingBattleVictories] = useState<BattleVictory[]>([]);
  const dismissBattleVictory = useCallback((id: string) => {
    setPendingBattleVictories((items) => items.filter((item) => item.id !== id));
  }, []);
  const [runtimeStates, setRuntimeSnapshot] = useState<IARuntimeStates>({
    wrongStreaks: {},
    triggerCooldowns: {},
    suppressedUntil: {},
    battleStates: {},
    lastSignals: [],
  });
  const runtimeRef = useRef(runtimeStates);
  // Correct + complete can arrive before React renders again. Every update
  // must see the previous signal's result, not the render's stale snapshot.
  const setRuntimeStates = useCallback((update: (prev: IARuntimeStates) => IARuntimeStates) => {
    const next = update(runtimeRef.current);
    runtimeRef.current = next;
    setRuntimeSnapshot(next);
  }, []);
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null);
  const storageWriteRef = useRef<Promise<unknown>>(Promise.resolve());
  const signalListenersRef = useRef<Set<IATriggerSignalListener>>(
    new Set<IATriggerSignalListener>()
  );

  const userId = usuario?.id ?? null;
  const profileName = perfilVisualDoAluno(usuario);
  const guideName = getBrainHexGuideName(profileName);
  const modoNome = usuario?.modoOperacao_nome ?? usuario?.modoOperacao_descricao ?? null;
  const profileCapabilities = useMemo(
    () => getBrainHexProfileCapabilities(profileName),
    [profileName]
  );
  const featureRegistry = DEFAULT_FEATURE_REGISTRY;
  const effectiveMentalState = useMemo(
    () => getEffectiveMentalState(mentalState),
    [mentalState]
  );
  // Quem liga é o `ModoDeCuidadoProvider`, montado dentro deste provider.
  const modoDeCuidadoAtivo = useSyncExternalStore(
    assinarModoDeCuidadoAtivo,
    modoDeCuidadoEstaAtivo,
    modoDeCuidadoEstaAtivo
  );
  const profileDefaultPatches = useMemo(
    () => inferProfileDefaultPatches(profileName, guideName, modoNome),
    [guideName, modoNome, profileName]
  );

  useEffect(() => {
    let active = true;
    setHydratedUserId(null);
    setPendingBattleVictories([]);
    setRuntimeStates(() => ({ wrongStreaks: {}, triggerCooldowns: {}, suppressedUntil: {}, battleStates: {}, lastSignals: [] }));

    async function hydratePreferences() {
      if (!userId) {
        if (active) {
          setUserPreferences({});
          setRuntimeStates((prev) => ({ ...prev, battleStates: {} }));
          setPendingCharacterCues([]);
        }
        return;
      }

      try {
        await storageWriteRef.current;
        const [rawPrefs, rawBattles] = await Promise.all([
          AsyncStorage.getItem(getFeaturePreferenceStorageKey(userId)),
          AsyncStorage.getItem(getBattleStateStorageKey(userId)),
        ]);

        if (!active) return;

        setUserPreferences(rawPrefs ? JSON.parse(rawPrefs) : {});
        setRuntimeStates((prev) => ({
          ...prev,
          battleStates: restoreBattleStates(rawBattles ? JSON.parse(rawBattles) : {}, prev.battleStates),
        }));
        setHydratedUserId(userId);
      } catch (error) {
        if (!active) return;
        setUserPreferences({});
        console.warn('[IA] Não foi possível recuperar a batalha salva; o histórico não será sobrescrito:', error);
      }
    }

    void hydratePreferences();

    return () => {
      active = false;
    };
  }, [setRuntimeStates, userId]);

  useEffect(() => {
    if (!userId || hydratedUserId !== userId) return;
    void AsyncStorage.setItem(
      getFeaturePreferenceStorageKey(userId),
      JSON.stringify(userPreferences)
    ).catch((error) => console.warn('[IA] Falha ao salvar preferências:', error));
  }, [hydratedUserId, userId, userPreferences]);

  useEffect(() => {
    if (!userId || hydratedUserId !== userId) return;
    const key = getBattleStateStorageKey(userId);
    const snapshot = JSON.stringify(runtimeStates.battleStates);
    storageWriteRef.current = storageWriteRef.current.catch(() => undefined)
      .then(() => AsyncStorage.setItem(key, snapshot))
      .catch((error) => console.warn('[IA] Falha ao salvar batalha:', error));
  }, [hydratedUserId, runtimeStates.battleStates, userId]);

  // O efeito acima só agenda a escrita quando o estado muda; se o app for
  // suspenso pelo SO logo depois de um golpe no boss (fechar/trocar de app),
  // o AsyncStorage.setItem encadeado pode não terminar a tempo e o dano mais
  // recente some ao reabrir. Igual ao flush de tempo de estudo em
  // useStudyTimeTracking/useTopicScreenTimeTracking, aqui força o flush do
  // snapshot mais atual (via ref) assim que o app sai de foreground.
  useEffect(() => {
    if (!userId || hydratedUserId !== userId) return;
    const key = getBattleStateStorageKey(userId);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') return;
      storageWriteRef.current = storageWriteRef.current.catch(() => undefined)
        .then(() => AsyncStorage.setItem(key, JSON.stringify(runtimeRef.current.battleStates)))
        .catch((error) => console.warn('[IA] Falha ao salvar batalha ao sair do app:', error));
    });
    return () => subscription.remove();
  }, [hydratedUserId, userId]);

  /**
   * O tamanho do percurso de cada topico, para dimensionar o boss.
   *
   * Vem da tela (`[id].tsx`), que e quem monta os blocos ja unindo material do
   * professor e personalizado. O contexto nao tem como derivar isso sozinho, e
   * chegar DEPOIS da primeira montagem do boss e o caso normal: a
   * personalizacao carrega em segundo plano. Por isso e estado, nao ref -- a
   * chegada precisa reexecutar o efeito que dimensiona, e `ensureBattleState`
   * ja sabe reescalar um boss existente preservando a proporcao de vida.
   */
  const [composicoesDeTopico, setComposicoesDeTopico] = useState<Record<number, ComposicaoDoTopico>>({});
  // Mesmo padrao de `runtimeRef`: `ensureBattleState` precisa do valor de
  // agora, nao do snapshot do render em que o callback foi criado.
  const composicoesRef = useRef(composicoesDeTopico);

  /**
   * Mesma coisa para os bosses de CONTEUDO, indexado por
   * `${topicoId}:${itemKey}`. Dois topicos podem ter `content:12`? Nao, o id e
   * global -- mas o topico no indice deixa a entrada obvia e barata de limpar.
   */
  const [composicoesDeItem, setComposicoesDeItem] = useState<Record<string, ComposicaoDoTopico>>({});
  const composicoesDeItemRef = useRef(composicoesDeItem);

  // Falas do boss por conteudo (`boss_falas`, base por perfil). O estado entra no
  // `resolveFeature` (nome do boss na tela); o ref serve os cues do `trackSignal`, que sorteiam
  // a fala na hora do evento. Mapa vazio = falas fixas de sempre.
  const [falasDoBoss, setFalasDoBoss] = useState<FalasPorConteudo>({});
  const falasDoBossRef = useRef(falasDoBoss);
  const registrarFalasDoBoss = useCallback((falas: FalasPorConteudo) => {
    falasDoBossRef.current = falas;
    setFalasDoBoss(falas);
  }, []);
  const falasDoEstado = (estado: IABattleRuntimeState) => {
    const conteudoId = conteudoDoBoss(estado.itemKey, estado.enemy);
    return conteudoId != null ? falasDoBossRef.current[conteudoId] : undefined;
  };

  const registrarComposicaoDoTopico = useCallback((
    topicoId: number,
    composicao: ComposicaoDoTopico,
    porConteudo?: Record<string, ComposicaoDoTopico>
  ) => {
    if (!Number.isFinite(topicoId)) return;
    setComposicoesDeTopico((prev) => {
      const anterior = prev[topicoId];
      if (anterior && anterior.conteudos === composicao.conteudos &&
        anterior.atividades === composicao.atividades && anterior.questoes === composicao.questoes) {
        return prev;
      }
      const proximo = { ...prev, [topicoId]: composicao };
      composicoesRef.current = proximo;
      return proximo;
    });

    if (!porConteudo) return;
    setComposicoesDeItem((prev) => {
      let mudou = false;
      const proximo = { ...prev };
      for (const [itemKey, valor] of Object.entries(porConteudo)) {
        const chave = chaveDeComposicaoDeItem(topicoId, itemKey);
        const anterior = prev[chave];
        if (anterior && anterior.conteudos === valor.conteudos &&
          anterior.atividades === valor.atividades && anterior.questoes === valor.questoes) {
          continue;
        }
        proximo[chave] = valor;
        mudou = true;
      }
      if (!mudou) return prev;
      composicoesDeItemRef.current = proximo;
      return proximo;
    });
  }, []);

  const registerTopicPayload = useCallback((payload: PersonalizedTopicPayload | null | undefined) => {
    if (!payload?.topicoId) return;

    setTopicPatches((prev) => {
      const nextEntry: TopicPatchState = {
        topicoId: payload.topicoId,
        cycleId: payload.planMeta.cycleId ?? null,
        patch: payload.aiPatch ?? null,
      };
      const currentEntry = prev[payload.topicoId];

      if (
        currentEntry?.cycleId === nextEntry.cycleId &&
        currentEntry?.patch === nextEntry.patch
      ) {
        return prev;
      }

      return {
        ...prev,
        [payload.topicoId]: nextEntry,
      };
    });

    if (payload.aiPatch?.mentalState) {
      setMentalState((prev) => {
        const nextMentalState = payload.aiPatch?.mentalState ?? null;
        if (
          prev?.kind === nextMentalState?.kind &&
          prev?.observedAt === nextMentalState?.observedAt &&
          prev?.expiresAt === nextMentalState?.expiresAt &&
          prev?.reason === nextMentalState?.reason
        ) {
          return prev;
        }
        return nextMentalState;
      });
    }
  }, []);

  const setActiveTopic = useCallback((topicoId: number | null, cycleId?: string | null) => {
    setActiveTopicId(topicoId);
    setActiveCycleId(cycleId ?? null);
  }, []);

  const getTopicPatch = useCallback(
    (topicoId?: number | null) => {
      if (topicoId == null) return null;
      return topicPatches[topicoId]?.patch ?? null;
    },
    [topicPatches]
  );

  const getCycleIdForTopico = useCallback(
    (topicoId?: number | null) => {
      if (topicoId == null) return activeCycleId ?? null;
      return topicPatches[topicoId]?.cycleId ?? activeCycleId ?? null;
    },
    [activeCycleId, topicPatches]
  );

  const hasItemFeaturePatch = useCallback(
    (topicoId: number | null | undefined, itemKey: string | null | undefined, key: IAFeatureKey) => {
      if (topicoId == null || !itemKey) return false;
      return Boolean(
        getTopicPatch(topicoId)?.items?.[itemKey]?.some((featurePatch) => featurePatch.key === key)
      );
    },
    [getTopicPatch]
  );

  const hasFeaturePatch = useCallback(
    (scope: IAFeatureSelectorScope, key: IAFeatureKey) => {
      const topicoId =
        scope.scope === "topic"
          ? scope.topicoId
          : scope.scope === "item"
          ? scope.topicoId ?? activeTopicId ?? null
          : activeTopicId ?? null;
      const patch = getTopicPatch(topicoId);

      if (scope.scope === "session") {
        return Boolean(patch?.session?.some((featurePatch) => featurePatch.key === key));
      }

      if (scope.scope === "topic") {
        return Boolean(patch?.topic?.some((featurePatch) => featurePatch.key === key));
      }

      return Boolean(
        scope.itemKey &&
          patch?.items?.[scope.itemKey]?.some((featurePatch) => featurePatch.key === key)
      );
    },
    [activeTopicId, getTopicPatch]
  );

  const resolveFeature = useCallback(
    (scope: IAFeatureSelectorScope, key: IAFeatureKey): IAResolvedFeatureState => {
      const descriptor = featureRegistry[key];
      const topicoId =
        scope.scope === "topic"
          ? scope.topicoId
          : scope.scope === "item"
          ? scope.topicoId ?? activeTopicId ?? null
          : activeTopicId ?? null;
      const itemKey = scope.scope === "item" ? scope.itemKey : null;
      const patch = getTopicPatch(topicoId);
      const sessionPatches = patch?.session ?? [];
      const topicPatchesList = patch?.topic ?? [];
      const itemPatches = itemKey ? patch?.items?.[itemKey] ?? [] : [];

      let resolved: IAResolvedFeatureState = {
        key,
        scope: scope.scope,
        enabled: descriptor.defaultEnabled,
        mode: descriptor.defaultMode ?? null,
        priority: descriptor.defaultPriority,
        cooldownMs: descriptor.defaultCooldownMs,
        copy: descriptor.copy ?? null,
        timer: descriptor.timer ?? null,
        battle: descriptor.battle ?? null,
        character: descriptor.character ?? null,
        topicoId,
        itemKey,
        disabledReason: null,
      };

      const mergePatch = (featurePatch?: IAFeaturePatch | null) => {
        if (!featurePatch || featurePatch.key !== key) return;
        if (featurePatch.enabled != null) resolved.enabled = featurePatch.enabled;
        if (featurePatch.mode != null) resolved.mode = featurePatch.mode;
        if (featurePatch.priority != null) resolved.priority = Number(featurePatch.priority);
        if (featurePatch.cooldownMs != null) {
          resolved.cooldownMs = Math.max(0, Number(featurePatch.cooldownMs));
        }
        resolved.copy = mergeCopy(resolved.copy, featurePatch.copy ?? null);
        resolved.timer = mergeTimer(resolved.timer, featurePatch.timer ?? null);
        resolved.battle = mergeBattle(resolved.battle, featurePatch.battle ?? null);
        resolved.character = {
          ...(resolved.character ?? {}),
          ...(featurePatch.character ?? {}),
        };
      };

      profileDefaultPatches.forEach(mergePatch);
      sessionPatches.forEach(mergePatch);
      topicPatchesList.forEach(mergePatch);
      itemPatches.forEach(mergePatch);

      if (key === "battle_mode" && resolved.battle) {
        resolved.battle = aplicarFalasNoBoss(resolved.battle, falasDoBoss, itemKey);
      }

      if (userPreferences[key] === false) {
        resolved.enabled = false;
        resolved.disabledReason = "user_preference";
      }

      if (
        resolved.enabled &&
        descriptor.disabledMentalStates?.includes(effectiveMentalState.kind)
      ) {
        resolved.enabled = false;
        resolved.disabledReason = "mental_state";
      }

      // Modo de cuidado (spec 2026-11-20, seção 4): sem relógio e sem boss enquanto ele vale.
      // Esconde também a contagem da tentativa já aberta; o prazo dela continua no servidor (#136).
      if (
        resolved.enabled &&
        modoDeCuidadoAtivo &&
        (key === "activity_timer" || key === "reading_timer" || key === "battle_mode")
      ) {
        resolved.enabled = false;
        resolved.disabledReason = "modo_cuidado";
      }

      const suppressedUntil =
        runtimeStates.suppressedUntil[buildScopeFeatureKey(scope, key)] ?? 0;
      if (resolved.enabled && suppressedUntil > getNow()) {
        resolved.enabled = false;
        resolved.disabledReason = "runtime_safety";
      }

      if (key === "battle_mode" && !profileCapabilities.hasBattle) {
        resolved.enabled = false;
        resolved.battle = null;
        resolved.disabledReason = "runtime_safety";
      }

      if ((key === "reading_timer" || key === "activity_timer") && !profileCapabilities.hasTimer) {
        resolved.enabled = false;
        resolved.timer = null;
        resolved.disabledReason = "runtime_safety";
      }

      if (key === "mentor_character" && !profileCapabilities.hasChat) {
        resolved.enabled = false;
        resolved.character = null;
        resolved.disabledReason = "runtime_safety";
      }

      if (key === "battle_mode" && (!resolved.battle?.enemy?.id || !resolved.battle.enemy.name)) {
        resolved.enabled = false;
      }

      if (key === "mentor_character") {
        resolved.character = {
          ...(resolved.character ?? {}),
          speakerName:
            resolved.character?.speakerName && resolved.character.speakerName !== "Guia"
              ? resolved.character.speakerName
              : guideName,
        };
        resolved.copy = resolved.copy
          ? {
              ...resolved.copy,
              speakerName:
                resolved.copy.speakerName && resolved.copy.speakerName !== "Guia"
                  ? resolved.copy.speakerName
                  : guideName,
            }
          : resolved.copy;
      }

      if (key !== "battle_mode" && key !== "mentor_character" && !resolved.timer?.durationSec) {
        resolved.enabled = false;
      }

      return resolved;
    },
    [
      activeTopicId,
      effectiveMentalState.kind,
      falasDoBoss,
      featureRegistry,
      getTopicPatch,
      guideName,
      modoDeCuidadoAtivo,
      profileCapabilities.hasBattle,
      profileCapabilities.hasChat,
      profileCapabilities.hasTimer,
      profileDefaultPatches,
      runtimeStates.suppressedUntil,
      userPreferences,
    ]
  );

  const resolveBattleScope = useCallback(
    (scope: BattleScope): BattleScope | null => {
      if (scope.scope === "item") {
        const itemTopicoId = scope.topicoId ?? activeTopicId ?? null;
        if (
          itemTopicoId != null &&
          hasItemFeaturePatch(itemTopicoId, scope.itemKey, "battle_mode")
        ) {
          const itemResolved = resolveFeature(
            { scope: "item", topicoId: itemTopicoId, itemKey: scope.itemKey },
            "battle_mode"
          );

          if (itemResolved.enabled && itemResolved.battle) {
            return { scope: "item", topicoId: itemTopicoId, itemKey: scope.itemKey };
          }
        }

        if (itemTopicoId != null) {
          const topicResolved = resolveFeature(
            { scope: "topic", topicoId: itemTopicoId },
            "battle_mode"
          );

          if (topicResolved.enabled && topicResolved.battle) {
            return { scope: "topic", topicoId: itemTopicoId };
          }
        }

        return null;
      }

      const topicResolved = resolveFeature(scope, "battle_mode");
      return topicResolved.enabled && topicResolved.battle ? scope : null;
    },
    [activeTopicId, hasItemFeaturePatch, resolveFeature]
  );

  const enqueueCue = useCallback((cue: Omit<IACharacterCue, "id" | "createdAt">) => {
    if (!cue.message?.trim()) return;

    const nextCue: IACharacterCue = {
      ...cue,
      id: buildDefaultCueId(),
      createdAt: getNow(),
    };

    setPendingCharacterCues((prev) => enfileirarCue(prev, nextCue));
  }, []);

  // A identidade de `getBattleState` muda junto com as batalhas. O React Compiler memoiza
  // `getBattleState(scope)` por função e escopo: com a identidade fixa (a leitura é pela ref), o
  // painel só via o golpe quando outra coisa mudava e ficava um golpe atrás, ou parado em 12/29
  // com o boss já derrotado (achado 1 dos testes dos jogos).
  const battleStatesDoRender = runtimeStates.battleStates;
  const getBattleState = useCallback(
    (scope: BattleScope) => {
      void battleStatesDoRender;
      if (!userId) return null;
      const selectedScope = resolveBattleScope(scope);
      if (!selectedScope) return null;

      const resolved = resolveFeature(selectedScope, "battle_mode");
      const battle = resolved.battle;
      if (!resolved.enabled || !battle) return null;

      const cycleId = getCycleIdForTopico(selectedScope.topicoId);
      const battleKey = buildBattleRuntimeKey(
        userId,
        selectedScope,
        battle.enemy.id,
        cycleId,
        battle.persistKey
      );

      return findStoredBattle(runtimeRef.current.battleStates, battleKey);
    },
    [battleStatesDoRender, getCycleIdForTopico, resolveBattleScope, resolveFeature, userId]
  );

  const ensureBattleState = useCallback(
    (scope: BattleScope, moduleDifficultyHint?: string | null) => {
      if (!userId) return null;
      const selectedScope = resolveBattleScope(scope);
      if (!selectedScope) return null;

      const resolved = resolveFeature(selectedScope, "battle_mode");
      const battle = resolved.battle;
      if (!resolved.enabled || !battle) return null;

      const cycleId = getCycleIdForTopico(selectedScope.topicoId);
      const battleKey = buildBattleRuntimeKey(
        userId,
        selectedScope,
        battle.enemy.id,
        cycleId,
        battle.persistKey
      );

      const existing = findStoredBattle(runtimeRef.current.battleStates, battleKey);
      const difficulty = normalizeBattleDifficulty(moduleDifficultyHint ?? existing?.moduleDifficulty);
      // A regra por dificuldade e o PISO: vale enquanto nao se sabe o tamanho
      // do percurso. Com a composicao em maos, o boss passa a ser uma fracao
      // do dano que a trilha consegue entregar -- ver `vidaDoBoss.ts`. Sem
      // isso todo topico do app nascia com os mesmos 180 de vida, o que deixa
      // o topico curto com um boss que nao morre e o longo com um que morre
      // cedo demais.
      // Escopo `item` e o boss do CONTEUDO: ele so recebe dano do proprio
      // conteudo e das atividades penduradas nele, entao dimensiona-lo pelo
      // percurso do topico daria a cada conteudo um boss do tamanho do topico
      // -- nenhum deles seria derrubavel sozinho.
      const topicoDaBatalha = selectedScope.topicoId ?? activeTopicId ?? 0;
      const composicao =
        selectedScope.scope === "item"
          ? composicoesDeItemRef.current[chaveDeComposicaoDeItem(topicoDaBatalha, selectedScope.itemKey)]
          : composicoesRef.current[topicoDaBatalha];
      const rule = dimensionarRegraDoBoss(difficulty, composicao, profileName);

      if (existing) {
        const previousHpMax = Math.max(1, Number(existing.enemy.hpMax ?? 1));
        const previousShieldMax = Math.max(0, Number(existing.enemy.shieldMax ?? 0));
        const hpRatio = Math.max(0, Math.min(1, Number(existing.currentHp ?? previousHpMax) / previousHpMax));
        const shieldRatio =
          previousShieldMax > 0
            ? Math.max(0, Math.min(1, Number(existing.currentShield ?? previousShieldMax) / previousShieldMax))
            : 0;
        // Falas geradas chegam depois do boss nascer (e o estado fica salvo no aparelho): o
        // nome e as falas acompanham a config, o id e a vida nao.
        const falasMudaram =
          existing.enemy.name !== battle.enemy.name ||
          existing.enemy.introLine !== battle.enemy.introLine ||
          existing.enemy.defeatLine !== battle.enemy.defeatLine;
        const needsAdjustment =
          falasMudaram ||
          previousHpMax !== rule.hpMax ||
          previousShieldMax !== rule.shieldMax ||
          normalizeBattleDifficulty(existing.moduleDifficulty ?? null) !== difficulty;

        if (needsAdjustment) {
          const adjustedState: IABattleRuntimeState = {
            ...existing,
            moduleDifficulty: difficulty,
            enemy: {
              ...existing.enemy,
              name: battle.enemy.name,
              introLine: battle.enemy.introLine,
              defeatLine: battle.enemy.defeatLine,
              hpMax: rule.hpMax,
              shieldMax: rule.shieldMax,
            },
            currentHp: Math.max(0, Math.round(rule.hpMax * hpRatio)),
            currentShield: Math.max(0, Math.round(rule.shieldMax * shieldRatio)),
            updatedAt: getNow(),
          };

          setRuntimeStates((prev) => ({
            ...prev,
            battleStates: {
              ...prev.battleStates,
              [battleKey]: adjustedState,
            },
          }));

          return adjustedState;
        }

        if (!runtimeRef.current.battleStates[battleKey]) {
          setRuntimeStates((prev) => ({ ...prev, battleStates: { ...prev.battleStates, [battleKey]: existing } }));
        }
        return existing;
      }

      const nextBattleState: IABattleRuntimeState = {
        topicoId:
          selectedScope.scope === "item"
            ? selectedScope.topicoId ?? activeTopicId ?? 0
            : selectedScope.topicoId,
        cycleId,
        moduleDifficulty: difficulty,
        enemy: {
          ...battle.enemy,
          hpMax: rule.hpMax,
          shieldMax: rule.shieldMax,
          itemKey: battle.enemy.itemKey ?? (selectedScope.scope === "item" ? selectedScope.itemKey : null),
        },
        itemKey:
          selectedScope.scope === "item"
            ? selectedScope.itemKey
            : battle.sourceItemKey ?? battle.enemy.itemKey ?? null,
        currentHp: rule.hpMax,
        currentShield: rule.shieldMax,
        totalDamage: 0,
        defeated: false,
        introShown: false,
        encounterEndsAt:
          battle.timing?.encounterDurationSec && battle.timing.encounterDurationSec > 0
            ? getNow() + battle.timing.encounterDurationSec * 1000
            : null,
        startedAt: getNow(),
        defeatedAt: null,
        lastDamageAt: null,
        warningSent: false,
        updatedAt: getNow(),
      };

      setRuntimeStates((prev) => ({
        ...prev,
        battleStates: {
          ...prev.battleStates,
          [battleKey]: nextBattleState,
        },
      }));

      return nextBattleState;
    },
    [activeTopicId, getCycleIdForTopico, profileName, resolveBattleScope, resolveFeature, setRuntimeStates, userId]
  );

  const dismissCharacterCue = useCallback((id: string) => {
    setPendingCharacterCues((prev) => prev.filter((cue) => cue.id !== id));
  }, []);

  const pushMentorCue = useCallback(
    (cue: {
      message: string;
      title?: string | null;
      topicoId?: number | null;
      itemKey?: string | null;
      actionLabel?: string | null;
      abrir?: boolean;
    }) => {
      const message = String(cue.message ?? "").trim();
      if (!message) return;

      enqueueCue({
        message,
        title: cue.title ?? `${guideName} e a personalização`,
        speakerName: guideName,
        avatarUrl: null,
        topicoId: cue.topicoId ?? null,
        itemKey: cue.itemKey ?? null,
        featureKey: "mentor_character",
        actionLabel: cue.actionLabel ?? "Entendi",
        ...(cue.abrir ? { abrir: true } : {}),
      });
    },
    [enqueueCue, guideName]
  );

  const subscribeToSignals = useCallback((listener: IATriggerSignalListener) => {
    signalListenersRef.current.add(listener);
    return () => {
      signalListenersRef.current.delete(listener);
    };
  }, []);

  const setUserFeaturePreference = useCallback(
    async (key: IAFeatureKey, enabled: boolean) => {
      setUserPreferences((prev) => ({
        ...prev,
        [key]: enabled,
      }));
    },
    []
  );

  const resetBattleState = useCallback(
    async (scope: BattleScope) => {
      if (!userId) return;

      setRuntimeStates((prev) => {
        const nextBattles = { ...prev.battleStates };

        Object.keys(nextBattles).forEach((battleKey) => {
          if (scope.scope === "topic") {
            if (battleKey.includes(`:${scope.topicoId}:`)) {
              delete nextBattles[battleKey];
            }
            return;
          }

          const itemTopicoId = scope.topicoId ?? activeTopicId ?? null;
          if (itemTopicoId == null) return;
          if (battleKey.includes(`:${itemTopicoId}:${scope.itemKey}:`)) {
            delete nextBattles[battleKey];
          }
        });

        return {
          ...prev,
          battleStates: nextBattles,
        };
      });
    },
    [activeTopicId, setRuntimeStates, userId]
  );

  const resolveBattleScopeFromSignal = useCallback(
    (signal: IATriggerSignal): BattleScope | null => {
      const topicoId = signal.topicoId ?? activeTopicId ?? null;
      if (topicoId == null) return null;

      const meta = (signal.meta ?? null) as Record<string, unknown> | null;
      const explicitContentItemKey =
        typeof meta?.contentItemKey === "string" && meta.contentItemKey.trim()
          ? meta.contentItemKey.trim()
          : null;
      const referencedContentId =
        typeof meta?.contentId === "number" && Number.isFinite(meta.contentId)
          ? Number(meta.contentId)
          : signal.contentId != null
          ? Number(signal.contentId)
          : null;
      const contentItemKey =
        explicitContentItemKey ??
        (signal.itemKey?.startsWith("content:") ? signal.itemKey : null) ??
        (referencedContentId != null ? buildIAItemKey("content", referencedContentId) : null);

      if (
        contentItemKey &&
        hasItemFeaturePatch(topicoId, contentItemKey, "battle_mode")
      ) {
        const itemScope: BattleScope = { scope: "item", topicoId, itemKey: contentItemKey };
        const itemResolved = resolveFeature(itemScope, "battle_mode");
        if (itemResolved.enabled && itemResolved.battle) {
          return itemScope;
        }
      }

      const topicScope: BattleScope = { scope: "topic", topicoId };
      const topicResolved = resolveFeature(topicScope, "battle_mode");
      return topicResolved.enabled && topicResolved.battle ? topicScope : null;
    },
    [activeTopicId, hasItemFeaturePatch, resolveFeature]
  );

  const emitSignal = useCallback(
    (inputSignal: IATriggerSignal) => {
      const signal: IATriggerSignal = {
        ...inputSignal,
        topicoId: inputSignal.topicoId ?? activeTopicId ?? null,
        itemKey: deriveItemKey(inputSignal),
        timestamp: inputSignal.timestamp ?? getNow(),
      };

      signalListenersRef.current.forEach((listener: IATriggerSignalListener) => {
        try {
          listener(signal);
        } catch (error) {
          console.warn("[IAContext] Falha ao notificar listener de sinal:", error);
        }
      });

      const itemKey = signal.itemKey ?? null;
      const wrongStreakKey =
        itemKey ??
        (signal.activityId != null ? buildIAItemKey("activity", signal.activityId) : null);
      const previousWrongStreak =
        wrongStreakKey != null ? runtimeRef.current.wrongStreaks[wrongStreakKey] ?? 0 : 0;

      let nextWrongStreak = previousWrongStreak;
      if (signal.type === "activity_wrong") {
        nextWrongStreak = previousWrongStreak + 1;
      } else if (
        signal.type === "activity_correct" ||
        signal.type === "activity_complete" ||
        signal.type === "content_complete"
      ) {
        nextWrongStreak = 0;
      }

      setRuntimeStates((prev) => ({
        ...prev,
        wrongStreaks:
          wrongStreakKey == null
            ? prev.wrongStreaks
            : {
                ...prev.wrongStreaks,
                [wrongStreakKey]: nextWrongStreak,
              },
        lastSignals: [...prev.lastSignals.slice(-9), signal],
      }));

      const matchedSignalTypes: IATriggerSignal["type"][] =
        signal.type === "activity_wrong" && nextWrongStreak >= 2
          ? [signal.type, "wrong_streak"]
          : [signal.type];

      const resolvedMentor = resolveFeature(
        itemKey
          ? { scope: "item", itemKey, topicoId: signal.topicoId ?? null }
          : signal.topicoId != null
          ? { scope: "topic", topicoId: signal.topicoId }
          : { scope: "session" },
        "mentor_character"
      );

      if (signal.topicoId != null) {
        const battleScope = resolveBattleScopeFromSignal(signal);
        const battleDifficulty = resolveBattleDifficultyFromSignal(signal);
        const battleState = battleScope
          ? ensureBattleState(battleScope, battleDifficulty)
          : null;
        const resolvedBattle = battleScope
          ? resolveFeature(battleScope, "battle_mode")
          : null;

        if (battleScope && resolvedBattle?.enabled && battleState && resolvedBattle.battle) {
          const cycleId = getCycleIdForTopico(battleScope.topicoId);
          const battleKey = buildBattleRuntimeKey(
            userId ?? "anonymous",
            battleScope,
            resolvedBattle.battle.enemy.id,
            cycleId,
            resolvedBattle.battle.persistKey
          );

          if (signal.type === "encounter_timeout") {
            // Boss revida quando o tempo do encontro esgota (decisao de produto):
            // recupera parte da vida e ergue as defesas (fica mais dificil) e
            // reinicia o cronometro do encontro. Nao causa dano ao boss nem cai
            // na logica normal de acerto do aluno.
            if (!battleState.defeated) {
              const hpMax = Math.max(1, Number(battleState.enemy.hpMax ?? 1));
              const shieldMax = Math.max(0, Number(battleState.enemy.shieldMax ?? 0));
              const hpRecuperado = Math.min(
                hpMax,
                Math.round(battleState.currentHp + hpMax * 0.25)
              );
              const escudoBonus = Math.max(
                1,
                Math.round((shieldMax > 0 ? shieldMax : hpMax * 0.1) * 0.5)
              );
              const duracaoSec = Number(
                resolvedBattle.battle.timing?.encounterDurationSec ?? 0
              );
              setRuntimeStates((prev) => ({
                ...prev,
                battleStates: {
                  ...prev.battleStates,
                  [battleKey]: {
                    ...battleState,
                    currentHp: hpRecuperado,
                    currentShield: battleState.currentShield + escudoBonus,
                    warningSent: false,
                    encounterEndsAt:
                      duracaoSec > 0
                        ? getNow() + duracaoSec * 1000
                        : battleState.encounterEndsAt,
                    updatedAt: getNow(),
                  },
                },
              }));
              // O cronometro reinicia a cada contra-ataque: com o aluno parado ele revida a cada
              // encontro. O balao avisa no maximo uma vez a cada 10 min; a vida volta sempre.
              if (getNow() - (battleState.contraAtaqueAvisadoEm ?? 0) >= CONTRA_ATAQUE_AVISO_MS) {
                enqueueCue({
                  message:
                    escolherFala(falasDoEstado(battleState), "contra_ataque") ??
                    "O boss revidou! Recuperou forças e ergueu as defesas. Acelere para derrubá-lo.",
                  title: `${battleState.enemy.name} contra-ataca`,
                  speakerName: battleState.enemy.name,
                  topicoId: signal.topicoId,
                  itemKey: battleState.itemKey ?? null,
                  featureKey: "battle_mode",
                });
                setRuntimeStates((prev) => ({
                  ...prev,
                  battleStates: {
                    ...prev.battleStates,
                    [battleKey]: { ...(prev.battleStates[battleKey] ?? battleState), contraAtaqueAvisadoEm: getNow() },
                  },
                }));
              }
            }
            return;
          }

          let warningTriggered = false;
          const shouldOpenIntro =
            ((battleScope.scope === "item" && signal.type === "content_open") ||
              (battleScope.scope === "topic" && signal.type === "topic_open")) &&
            !battleState.introShown &&
            Boolean(battleState.enemy.introLine);

          if (shouldOpenIntro) {
            enqueueCue({
              message: escolherFala(falasDoEstado(battleState), "entrada") ?? battleState.enemy.introLine ?? "",
              title: battleState.enemy.name,
              speakerName: battleState.enemy.name,
              topicoId: signal.topicoId,
              itemKey: battleState.itemKey ?? null,
              featureKey: "battle_mode",
            });

            setRuntimeStates((prev) => ({
              ...prev,
              battleStates: {
                ...prev.battleStates,
                [battleKey]: {
                  ...(prev.battleStates[battleKey] ?? battleState),
                  introShown: true,
                  updatedAt: getNow(),
                },
              },
            }));
          }

          const timing = resolvedBattle.battle.timing;
          if (
            timing?.warningAtSec != null &&
            battleState.encounterEndsAt &&
            !battleState.warningSent
          ) {
            const remainingMs = battleState.encounterEndsAt - getNow();
            if (remainingMs > 0 && remainingMs <= timing.warningAtSec * 1000) {
              warningTriggered = true;
              enqueueCue({
                // `copy.body` e o texto do modo batalha ("Cada acerto enfraquece..."), nao um alerta.
                message:
                  escolherFala(falasDoEstado(battleState), "alerta_tempo") ??
                  "O encontro está no limite. Mantenha o foco para finalizar este conteúdo.",
                title: "Boss em alerta",
                speakerName:
                  battleState.enemy.name ??
                  resolvedBattle.copy?.speakerName ??
                  guideName,
                topicoId: signal.topicoId,
                itemKey: battleState.itemKey ?? null,
                featureKey: "battle_mode",
                actionLabel: "Continuar",
              });

              setRuntimeStates((prev) => ({
                ...prev,
                battleStates: {
                  ...prev.battleStates,
                  [battleKey]: {
                    ...(prev.battleStates[battleKey] ?? battleState),
                    warningSent: true,
                    updatedAt: getNow(),
                  },
                },
              }));
            }
          }

          const damage = getDefaultBattleDamage(signal, resolvedBattle.battle);
          if (damage > 0) {
            const latest = runtimeRef.current.battleStates[battleKey] ?? battleState;
            const { nextState, defeatedNow } = applyDamageToBattleState(latest, damage);
            const falas = falasDoEstado(latest);
            // Provocacao, marco de vida (metade / um quarto) ou ultimas palavras, conforme o golpe.
            const golpe = falaDoGolpe({
              falas,
              hpAntes: latest.currentHp,
              hpDepois: nextState.currentHp,
              hpMax: Number(latest.enemy.hpMax ?? 1),
              derrotado: defeatedNow,
              marcosAnunciados: latest.bossMarcos,
            });
            setRuntimeStates((prev) => ({
              ...prev,
              battleStates: {
                ...prev.battleStates,
                [battleKey]: {
                  ...nextState,
                  warningSent: latest.warningSent || warningTriggered,
                  bossMarcos: golpe.marcos,
                },
              },
            }));
            if (golpe.texto) {
              enqueueCue({
                message: golpe.texto,
                title: latest.enemy.name,
                speakerName: latest.enemy.name,
                topicoId: signal.topicoId,
                itemKey: latest.itemKey ?? null,
                featureKey: "battle_mode",
              });
            }

            if (defeatedNow) {
              const victory: BattleVictory = {
                id: `${battleKey}:${nextState.defeatedAt}`, userId, state: nextState,
                message:
                  escolherFala(falas, "vitoria") ??
                  resolvedBattle.battle.victoryMessage ??
                  'Seu esforço venceu este desafio. Continue sua jornada!',
              };
              setPendingBattleVictories((items) => items.some((item) => item.id === victory.id) ? items : [...items, victory]);
            }
          }
        }
      }

      const topicPatch = signal.topicoId != null ? topicPatches[signal.topicoId]?.patch : null;
      const triggerRules: IATriggerRule[] = [
        ...(topicPatch?.triggers ?? []),
      ];

      const processRule = (rule: IATriggerRule) => {
        const signals = Array.isArray(rule.signal) ? rule.signal : [rule.signal];
        if (!signals.some((ruleSignal) => matchedSignalTypes.includes(ruleSignal))) return;
        if (rule.featureKey && !FEATURE_KEYS.includes(rule.featureKey)) return;
        if (
          rule.itemKey &&
          itemKey &&
          rule.itemKey !== itemKey
        ) {
          return;
        }
        if (
          rule.mentalStates?.length &&
          !rule.mentalStates.includes(effectiveMentalState.kind)
        ) {
          return;
        }
        if (
          rule.minWrongStreak != null &&
          nextWrongStreak < Number(rule.minWrongStreak)
        ) {
          return;
        }

        const ruleKey = `trigger:${rule.id}`;
        const nextAllowedAt = runtimeStates.triggerCooldowns[ruleKey] ?? 0;
        if (nextAllowedAt > getNow()) return;

        if (rule.cue) {
          enqueueCue({
            ...rule.cue,
            topicoId: rule.cue.topicoId ?? signal.topicoId,
            itemKey: rule.cue.itemKey ?? itemKey,
          });
        }

        if (rule.cooldownMs && rule.cooldownMs > 0) {
          setRuntimeStates((prev) => ({
            ...prev,
            triggerCooldowns: {
              ...prev.triggerCooldowns,
              [ruleKey]: getNow() + Number(rule.cooldownMs),
            },
          }));
        }
      };

      triggerRules.forEach(processRule);

      if (
        resolvedMentor.enabled &&
        matchedSignalTypes.includes("wrong_streak") &&
        nextWrongStreak >= 2
      ) {
        enqueueCue({
          message:
            resolvedMentor.copy?.body ??
            "Vamos por partes. Respire, revise o enunciado e tente novamente.",
          title: resolvedMentor.copy?.title ?? "Dica do mentor",
          speakerName:
            resolvedMentor.character?.speakerName ??
            resolvedMentor.copy?.speakerName ??
            guideName,
          avatarUrl: resolvedMentor.character?.avatarUrl ?? null,
          topicoId: signal.topicoId,
          itemKey,
          featureKey: "mentor_character",
          actionLabel: resolvedMentor.copy?.actionLabel ?? "Continuar",
        });
      }

      if (
        resolvedMentor.enabled &&
        signal.type === "timer_timeout" &&
        resolvedMentor.mode === "__disabled__"
      ) {
        enqueueCue({
          message:
            resolvedMentor.copy?.body ??
            "Seu tempo acabou. Se quiser, faça uma pausa curta e retome com calma.",
          title: "Tempo esgotado",
          speakerName:
            resolvedMentor.character?.speakerName ??
            resolvedMentor.copy?.speakerName ??
            guideName,
          avatarUrl: resolvedMentor.character?.avatarUrl ?? null,
          topicoId: signal.topicoId,
          itemKey,
          featureKey: "mentor_character",
          actionLabel: "Entendi",
        });
      }
    },
    [
      activeTopicId,
      effectiveMentalState.kind,
      enqueueCue,
      ensureBattleState,
      getCycleIdForTopico,
      setRuntimeStates,
      resolveBattleScopeFromSignal,
      resolveFeature,
      runtimeStates.triggerCooldowns,
      topicPatches,
      guideName,
      userId,
    ]
  );

  useEffect(() => {
    if (activeTopicId == null) return;
    // As composicoes entram nas dependencias de proposito: a personalizacao
    // carrega depois da primeira montagem, e e a chegada dela que permite
    // redimensionar. `ensureBattleState` reescala o estado existente
    // preservando a proporcao de vida ja tirada.
    void ensureBattleState({ scope: "topic", topicoId: activeTopicId });

    // O boss de CONTEUDO nasce no primeiro sinal daquele conteudo, que pode
    // chegar antes de a tela registrar a composicao -- nesse caso ele nasceu
    // com a tabela fixa. Reexecutar por item aqui e o que o corrige. Item sem
    // patch de batalha devolve null sem efeito nenhum.
    const prefixo = `${activeTopicId}:`;
    for (const chave of Object.keys(composicoesDeItem)) {
      if (!chave.startsWith(prefixo)) continue;
      void ensureBattleState({
        scope: "item",
        topicoId: activeTopicId,
        itemKey: chave.slice(prefixo.length),
      });
    }
  }, [activeTopicId, composicoesDeItem, composicoesDeTopico, ensureBattleState]);

  const resolvedFeatures = useMemo<IAResolvedFeaturesState>(() => {
    const session = FEATURE_KEYS.reduce((acc, key) => {
      acc[key] = resolveFeature({ scope: "session" }, key);
      return acc;
    }, {} as Record<IAFeatureKey, IAResolvedFeatureState>);

    const topics = activeTopicId != null
      ? {
          [activeTopicId]: FEATURE_KEYS.reduce((acc, key) => {
            acc[key] = resolveFeature({ scope: "topic", topicoId: activeTopicId }, key);
            return acc;
          }, {} as Record<IAFeatureKey, IAResolvedFeatureState>),
        }
      : {};

    const items: Record<string, Record<IAFeatureKey, IAResolvedFeatureState>> = {};
    if (activeTopicId != null) {
      const itemKeys = Object.keys(topicPatches[activeTopicId]?.patch?.items ?? {});
      itemKeys.forEach((itemKey) => {
        items[itemKey] = FEATURE_KEYS.reduce((acc, key) => {
          acc[key] = resolveFeature(
            { scope: "item", topicoId: activeTopicId, itemKey },
            key
          );
          return acc;
        }, {} as Record<IAFeatureKey, IAResolvedFeatureState>);
      });
    }

    return {
      session,
      topics,
      items,
    };
  }, [activeTopicId, resolveFeature, topicPatches]);

  const value = useMemo<IAContextValue>(
    () => ({
      mentalState: effectiveMentalState,
      featureRegistry,
      resolvedFeatures,
      runtimeStates,
      userPreferences,
      pendingCharacterCues,
      pendingBattleVictories,
      dismissBattleVictory,
      registerTopicPayload,
      registrarFalasDoBoss,
      setActiveTopic,
      registrarComposicaoDoTopico,
      hasFeaturePatch,
      resolveFeature,
      emitSignal,
      subscribeToSignals,
      setUserFeaturePreference,
      dismissCharacterCue,
      pushMentorCue,
      getBattleState,
      resetBattleState,
    }),
    [
      dismissCharacterCue,
      effectiveMentalState,
      emitSignal,
      featureRegistry,
      getBattleState,
      hasFeaturePatch,
      pendingCharacterCues,
      pendingBattleVictories,
      dismissBattleVictory,
      pushMentorCue,
      registerTopicPayload,
      registrarFalasDoBoss,
      resetBattleState,
      resolveFeature,
      resolvedFeatures,
      runtimeStates,
      setActiveTopic,
      registrarComposicaoDoTopico,
      setUserFeaturePreference,
      subscribeToSignals,
      userPreferences,
    ]
  );

  return <IAContext.Provider value={value}>{children}</IAContext.Provider>;
}

export function useIA() {
  const context = useContext(IAContext);
  if (!context) {
    throw new Error("useIA deve ser usado dentro de um IAProvider");
  }
  return context;
}
