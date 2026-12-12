import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontFamily } from "@/styles/GlobalStyle";
import {
  argumentosDeCriacao,
  mensagemDaArena,
  QUANTIDADE_DA_ARENA,
  sortearParaArena,
  validarNovoDesafio,
  type FormatoDaArena,
  type ModoDaArena,
  type NovoDesafio,
} from "@/services/social/arenaModel";
import { criarDesafioNaArena } from "@/services/social/guildService";
import {
  esvaziarVaga,
  ocupanteDaVaga,
  ocuparVaga,
  papelDoColega,
  proximaVagaVazia,
  ROTULO_DO_FORMATO,
  vagasDoFormato,
  type Vaga,
} from "@/services/social/partidaModel";
import { avisarFalha } from "@/services/saude/medicao";
import type { ProfileShellPalette } from "@/utils/profileShellTheme";
import { esperar, estalar, NATIVO, useEntrada, usePulso } from "./animacoes";
import { corDoRival, EmblemaVs, FUNDO_DA_PECA, FUNDO_DO_CARTAO, PalcoDaArena, RostoNaArena, type Lutador } from "./pecas";
import { useDadosDaArena } from "./useDadosDaArena";

type Icone = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const FORMATOS: { key: FormatoDaArena; texto: string; icone: Icone; lados: [number, number] }[] = [
  { key: "solo", texto: "Você contra um colega.", icone: "sword-cross", lados: [1, 1] },
  { key: "dupla", texto: "Você e uma dupla contra outra dupla.", icone: "account-multiple", lados: [2, 2] },
  { key: "guilda", texto: "Sua guilda contra outra guilda.", icone: "shield-half-full", lados: [0, 0] },
];

// O que cada modo decide é o que `arena_encerrar` faz: vence quem acertar mais (proporcional ao
// tamanho da equipe), e só a Velocidade desempata pelo tempo das respostas.
const MODOS: { key: ModoDaArena; rotulo: string; texto: string; icone: Icone }[] = [
  { key: "precisao", rotulo: "Precisão", texto: "Vence quem acertar mais.", icone: "bullseye-arrow" },
  { key: "velocidade", rotulo: "Velocidade", texto: "No empate, vence quem respondeu mais rápido.", icone: "flash" },
  { key: "todos", rotulo: "Todos", texto: "Vence quem acertar mais. Empate fica empate.", icone: "all-inclusive" },
];

type Props = {
  classeDaRota: string | string[] | undefined;
  /** O "Desafiar" do cartão do amigo chega com o duelo e o colega já escolhidos. */
  formatoInicial?: string;
  adversarioInicial?: string;
};

/**
 * O lobby da Arena (`/arena`), em tela própria: o confronto montado no palco (eu à esquerda, o
 * outro lado à direita, o VS no meio), o modo da partida, a busca aleatória com roleta e os
 * colegas para tocar e pôr na vaga. "Começar" manda o mesmo convite de sempre
 * (`arena_desafio_criar`), mostra o confronto entrando e leva direto à partida, porque quem cria já
 * está aceito e pode jogar enquanto o outro lado não aceita.
 */
export function TelaDoLobby({ classeDaRota, formatoInicial, adversarioInicial }: Props) {
  const dados = useDadosDaArena(classeDaRota);
  const { classeId, meuId, eu, profile, palette, reduzido, pessoas, guildas, pronto, lutadorDe } = dados;
  const minhaGuilda = guildas.find((g) => g.souMembro) ?? null;
  const rivais = useMemo(() => guildas.filter((g) => !g.souMembro && g.membrosAtivos > 0), [guildas]);
  const colegas = useMemo(
    () => [...pessoas.filter((p) => p.status !== "blocked" && p.alunoId !== meuId)].sort((a, b) => Number(b.online) - Number(a.online)),
    [pessoas, meuId],
  );

  const inicial = (formato: FormatoDaArena): NovoDesafio => ({ formato, aliado: null, adversarios: [], guildaId: minhaGuilda?.id ?? null, guildaRival: null });
  const formatoDaRota = FORMATOS.some((f) => f.key === formatoInicial) ? (formatoInicial as FormatoDaArena) : null;
  const [passo, setPasso] = useState<"modo" | "montar">(formatoDaRota ? "montar" : "modo");
  const [novo, setNovo] = useState<NovoDesafio>(() => ({ ...inicial(formatoDaRota ?? "solo"), adversarios: adversarioInicial ? [adversarioInicial] : [] }));
  const [vagaAtiva, setVagaAtiva] = useState<Vaga | null>(null);
  const [modo, setModo] = useState<ModoDaArena>("precisao");
  const [previa, setPrevia] = useState<NovoDesafio | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [intro, setIntro] = useState(false);
  const roleta = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (roleta.current) clearInterval(roleta.current); }, []);

  // A guilda chega depois do primeiro render: o desafio de guilda precisa do id dela.
  useEffect(() => {
    setNovo((n) => (n.guildaId === (minhaGuilda?.id ?? null) ? n : { ...n, guildaId: minhaGuilda?.id ?? null }));
  }, [minhaGuilda?.id]);

  const visto = previa ?? novo;
  const problema = validarNovoDesafio(novo, meuId);
  const alvo = vagaAtiva ?? proximaVagaVazia(novo);
  const pronta = !problema && !enviando && !previa;

  function escolherFormato(f: FormatoDaArena) {
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    setNovo(inicial(f));
    setVagaAtiva(null);
    setErro(null);
    setPasso("montar");
  }

  function tocarColega(alunoId: string) {
    if (previa) return;
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    const papel = papelDoColega(novo, alunoId);
    // Tocar de novo quem já está numa vaga tira ele de lá.
    if (papel && !vagaAtiva) {
      setNovo({ ...novo, aliado: papel === "aliado" ? null : novo.aliado, adversarios: novo.adversarios.filter((x) => x !== alunoId) });
      return;
    }
    // Duelo com a vaga cheia: o colega tocado vira o adversário. Na dupla cheia, toca-se a vaga antes.
    const destino = alvo ?? (novo.formato === "solo" ? { lado: "adversario" as const, indice: 0 } : null);
    if (!destino) return;
    setNovo(ocuparVaga(novo, destino, alunoId));
    setVagaAtiva(null);
    setErro(null);
  }

  function tocarVaga(v: Vaga) {
    if (previa) return;
    if (ocupanteDaVaga(novo, v)) {
      setNovo(esvaziarVaga(novo, v));
      setVagaAtiva(v.lado === "adversario" ? { lado: "adversario", indice: Math.min(v.indice, novo.adversarios.length - 1) } : v);
    } else {
      setVagaAtiva(v);
    }
  }

  /** Partida rápida: os rostos giram nas vagas e param no sorteio, como o matchmaking dos jogos. */
  function buscaAleatoria() {
    if (previa) return;
    setErro(null);
    setVagaAtiva(null);
    const base: NovoDesafio = { ...novo, adversarios: [], guildaRival: null, aliado: novo.formato === "dupla" ? novo.aliado : null };
    const final = sortearParaArena(base, colegas, rivais);
    if (reduzido || (novo.formato !== "guilda" && colegas.length < 2) || (novo.formato === "guilda" && rivais.length < 2)) {
      setNovo(final);
      return;
    }
    let giros = 0;
    roleta.current = setInterval(() => {
      giros += 1;
      setPrevia(sortearParaArena(base, colegas, rivais));
      if (Platform.OS !== "web") void Haptics.selectionAsync();
      if (giros >= 10) {
        if (roleta.current) clearInterval(roleta.current);
        roleta.current = null;
        setPrevia(null);
        setNovo(final);
        if (Platform.OS !== "web") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }, 95);
  }

  async function comecar() {
    if (!pronta) return;
    setEnviando(true);
    setErro(null);
    setIntro(true);
    if (Platform.OS !== "web") void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    try {
      const [r] = await Promise.all([
        criarDesafioNaArena(argumentosDeCriacao(classeId, novo, modo, QUANTIDADE_DA_ARENA)) as Promise<{ id?: string } | null>,
        esperar(reduzido ? 0 : 1500),
      ]);
      const id = r && typeof r === "object" ? r.id : null;
      if (id) router.replace({ pathname: "/arena/[id]", params: { id, classe: String(classeId), novo: "1" } });
      else router.back();
    } catch (error) {
      avisarFalha("arena/criar", "[Arena] Falha ao criar o desafio:", error);
      setIntro(false);
      setErro(mensagemDaArena(error));
      setEnviando(false);
    }
  }

  const voltar = () => (passo === "montar" && !formatoDaRota ? setPasso("modo") : router.back());
  const formato = FORMATOS.find((f) => f.key === novo.formato) ?? FORMATOS[0];
  const guildaRival = rivais.find((g) => g.id === visto.guildaRival) ?? null;

  return (
    <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
      <SafeAreaView style={s.tela} edges={["top", "bottom"]}>
        <View style={s.topo}>
          <Pressable onPress={voltar} accessibilityRole="button" accessibilityLabel={passo === "montar" && !formatoDaRota ? "Voltar para os modos" : "Sair da arena"} hitSlop={10} style={[s.botaoTopo, { borderColor: palette.border }]}>
            <MaterialCommunityIcons name="arrow-left" size={22} color={palette.text} />
          </Pressable>
          <View style={s.topoTexto}>
            <Text accessibilityRole="header" style={[s.titulo, { color: palette.text }]}>{passo === "modo" ? "Arena" : ROTULO_DO_FORMATO[novo.formato]}</Text>
            <Text style={[s.subtitulo, { color: palette.textMuted }]}>{QUANTIDADE_DA_ARENA} questões · uma tentativa cada · vale Elo</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={s.rolagem} showsVerticalScrollIndicator={false}>
          <Confronto
            novo={visto}
            passo={passo}
            eu={eu}
            lutadorDe={lutadorDe}
            minhaGuilda={minhaGuilda?.nome ?? null}
            guildaRival={guildaRival?.nome ?? null}
            alvo={previa ? null : alvo}
            onVaga={tocarVaga}
            girando={Boolean(previa)}
            palette={palette}
            reduzido={reduzido}
          />

          {passo === "modo" ? (
            <View style={s.bloco}>
              <Text style={[s.rotulo, { color: palette.textMuted }]}>ESCOLHA O CONFRONTO</Text>
              {FORMATOS.map((f, i) => (
                <CartaoDeFormato key={f.key} indice={i} formato={f} bloqueado={f.key === "guilda" && !minhaGuilda} onPress={() => escolherFormato(f.key)} palette={palette} reduzido={reduzido} />
              ))}
              {!minhaGuilda && pronto ? <Text style={[s.dica, { color: palette.textMuted }]}>Guilda x guilda abre quando você entra numa guilda (aba Social, Guildas).</Text> : null}
            </View>
          ) : (
            <View style={s.bloco}>
              <Text style={[s.rotulo, { color: palette.textMuted }]}>MODO</Text>
              <View style={s.modos}>
                {MODOS.map((m) => {
                  const ativo = modo === m.key;
                  return (
                    <Pressable key={m.key} onPress={() => setModo(m.key)} accessibilityRole="radio" accessibilityState={{ checked: ativo }} accessibilityLabel={`${m.rotulo}. ${m.texto}`}
                      style={[s.modo, { borderColor: ativo ? palette.accent : palette.border, backgroundColor: FUNDO_DO_CARTAO, borderWidth: ativo ? 2 : 1 }]}>
                      <MaterialCommunityIcons name={m.icone} size={22} color={ativo ? palette.accent : palette.textMuted} />
                      <Text style={[s.modoRotulo, { color: palette.text }]}>{m.rotulo}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[s.dica, { color: palette.textMuted }]}>{MODOS.find((m) => m.key === modo)?.texto}</Text>

              <BotaoPartidaRapida girando={Boolean(previa)} guilda={novo.formato === "guilda"} onPress={buscaAleatoria} palette={palette} reduzido={reduzido} />

              <Text style={[s.rotulo, { color: palette.textMuted }]}>
                {novo.formato === "guilda" ? "OU ESCOLHA A GUILDA RIVAL" : alvo ? `OU TOQUE NUM COLEGA · ${alvo.lado === "aliado" ? "SUA DUPLA" : "ADVERSÁRIO"}` : "CONFRONTO MONTADO · TOQUE PARA TROCAR"}
              </Text>
              {novo.formato === "guilda" ? (
                <View style={s.grade}>
                  {rivais.length ? rivais.map((g, i) => (
                    <CartaoDeGuilda key={g.id} indice={i} nome={g.nome} membros={g.membrosAtivos} ativo={novo.guildaRival === g.id}
                      onPress={() => setNovo({ ...novo, guildaRival: novo.guildaRival === g.id ? null : g.id })} palette={palette} reduzido={reduzido} />
                  )) : <Text style={[s.dica, { color: palette.textMuted }]}>Nenhuma outra guilda com membros na turma.</Text>}
                </View>
              ) : (
                <View style={s.grade}>
                  {colegas.length ? colegas.map((p, i) => (
                    <CartaoDeColega key={p.alunoId} indice={i} lutador={lutadorDe(p.alunoId)!} papel={papelDoColega(visto, p.alunoId)} onPress={() => tocarColega(p.alunoId)} palette={palette} reduzido={reduzido} />
                  )) : pronto ? <Text style={[s.dica, { color: palette.textMuted }]}>Nenhum colega disponível na turma.</Text> : <ActivityIndicator color={palette.accent} />}
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {passo === "montar" ? (
          <View style={[s.rodape, { borderTopColor: palette.border, backgroundColor: palette.background }]}>
            {erro ?? problema ? <Text style={[s.aviso, { color: erro ? palette.text : palette.textMuted }]}>{erro ?? problema}</Text> : null}
            <BotaoComecar pronta={pronta} enviando={enviando} onPress={() => void comecar()} palette={palette} reduzido={reduzido} icone={formato.icone} />
          </View>
        ) : null}
      </SafeAreaView>

      {intro ? (
        <IntroDoConfronto
          esquerda={novo.formato === "guilda" ? [] : [eu, ...(novo.formato === "dupla" ? [lutadorDe(novo.aliado)] : [])].filter(Boolean) as Lutador[]}
          direita={novo.adversarios.map((id) => lutadorDe(id)).filter(Boolean) as Lutador[]}
          nomeEsquerda={novo.formato === "guilda" ? minhaGuilda?.nome ?? "Sua guilda" : null}
          nomeDireita={novo.formato === "guilda" ? guildaRival?.nome ?? "Rival" : null}
          palette={palette}
          reduzido={reduzido}
        />
      ) : null}
    </PalcoDaArena>
  );
}

// ── O palco do confronto ─────────────────────────────────────────────────────────────────

function Escudo({ nome, cor, palette, vazio = false }: { nome: string | null; cor: string; palette: ProfileShellPalette; vazio?: boolean }) {
  return (
    <View style={s.escudo}>
      <View style={[s.escudoIcone, { borderColor: vazio ? palette.borderStrong : cor, borderStyle: vazio ? "dashed" : "solid" }]}>
        <MaterialCommunityIcons name="shield-half-full" size={38} color={vazio ? palette.textMuted : cor} />
      </View>
      <Text numberOfLines={2} style={[s.escudoNome, { color: vazio ? palette.textMuted : palette.text }]}>{nome ?? "?"}</Text>
    </View>
  );
}

function Confronto({
  novo, passo, eu, lutadorDe, minhaGuilda, guildaRival, alvo, onVaga, girando, palette, reduzido,
}: {
  novo: NovoDesafio;
  passo: "modo" | "montar";
  eu: Lutador | null;
  lutadorDe: (id: string | null) => Lutador | null;
  minhaGuilda: string | null;
  guildaRival: string | null;
  alvo: Vaga | null;
  onVaga: (v: Vaga) => void;
  girando: boolean;
  palette: ProfileShellPalette;
  reduzido: boolean;
}) {
  const entrada = useEntrada(reduzido, 0, `${passo}-${novo.formato}`);
  const vagas = passo === "modo" ? [] : vagasDoFormato(novo.formato);
  const ehAlvo = (v: Vaga) => alvo?.lado === v.lado && alvo.indice === v.indice;
  const vaga = (v: Vaga) => (
    <RostoNaArena
      key={`${v.lado}-${v.indice}`}
      lutador={lutadorDe(ocupanteDaVaga(novo, v))}
      tamanho={novo.formato === "dupla" ? 64 : 92}
      cor={v.lado === "aliado" ? palette.accent : corDoRival(palette.accent)}
      palette={palette}
      reduzido={reduzido}
      ativa={ehAlvo(v) || girando}
      onPress={() => onVaga(v)}
      rotuloVazio={v.lado === "aliado" ? "Vaga da sua dupla" : "Vaga do adversário"}
    />
  );
  const guilda = passo === "montar" && novo.formato === "guilda";
  return (
    <Animated.View style={[s.confronto, entrada]}>
      <View style={s.ladoConfronto}>
        {guilda ? <Escudo nome={minhaGuilda} cor={palette.accent} palette={palette} /> : (
          <>
            <RostoNaArena lutador={eu} tamanho={novo.formato === "dupla" && passo === "montar" ? 64 : 92} cor={palette.accent} palette={palette} reduzido={reduzido} />
            {vagas.filter((v) => v.lado === "aliado").map(vaga)}
          </>
        )}
      </View>
      <EmblemaVs palette={palette} reduzido={reduzido} tamanho={68} />
      <View style={s.ladoConfronto}>
        {guilda ? <Escudo nome={guildaRival} cor={corDoRival(palette.accent)} palette={palette} vazio={!guildaRival} /> : passo === "modo" ? (
          <RostoNaArena lutador={null} tamanho={92} cor={corDoRival(palette.accent)} palette={palette} reduzido={reduzido} rotuloVazio="Adversário" />
        ) : vagas.filter((v) => v.lado === "adversario").map(vaga)}
      </View>
    </Animated.View>
  );
}

// ── Cartões ──────────────────────────────────────────────────────────────────────────────

function CartaoDeFormato({ indice, formato, bloqueado, onPress, palette, reduzido }: {
  indice: number; formato: (typeof FORMATOS)[number]; bloqueado: boolean; onPress: () => void; palette: ProfileShellPalette; reduzido: boolean;
}) {
  const entrada = useEntrada(reduzido, 120 + indice * 110);
  const toque = useRef(new Animated.Value(1)).current;
  const rotulo = ROTULO_DO_FORMATO[formato.key];
  const pontos = (n: number, cor: string) => Array.from({ length: n }, (_, i) => <View key={i} style={[s.ponto, { backgroundColor: cor }]} />);
  return (
    <Animated.View style={[entrada, { transform: [...entrada.transform, { scale: toque }] }]}>
      <Pressable disabled={bloqueado} onPress={onPress}
        onPressIn={() => !reduzido && Animated.spring(toque, { toValue: 0.97, useNativeDriver: NATIVO }).start()}
        onPressOut={() => Animated.spring(toque, { toValue: 1, friction: 4, useNativeDriver: NATIVO }).start()}
        accessibilityRole="button" accessibilityLabel={`${rotulo}. ${bloqueado ? "Entre numa guilda para jogar." : formato.texto}`}
        style={[s.formato, { borderColor: bloqueado ? palette.border : palette.accent, backgroundColor: FUNDO_DO_CARTAO, opacity: bloqueado ? 0.65 : 1 }]}>
        <View style={[s.formatoIcone, { backgroundColor: palette.accentSoft }]}>
          <MaterialCommunityIcons name={bloqueado ? "lock-outline" : formato.icone} size={30} color={palette.accent} />
        </View>
        <View style={s.formatoTexto}>
          <Text style={[s.formatoTitulo, { color: palette.text }]}>{rotulo}</Text>
          <Text style={[s.formatoDescricao, { color: palette.textMuted }]}>{bloqueado ? "Entre numa guilda para jogar." : formato.texto}</Text>
        </View>
        {formato.lados[0] ? (
          <View style={s.formacao} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={s.formacaoLado}>{pontos(formato.lados[0], palette.accent)}</View>
            <Text style={[s.formacaoVs, { color: palette.textMuted }]}>x</Text>
            <View style={s.formacaoLado}>{pontos(formato.lados[1], corDoRival(palette.accent))}</View>
          </View>
        ) : <MaterialCommunityIcons name="chevron-right" size={26} color={palette.textMuted} />}
      </Pressable>
    </Animated.View>
  );
}

function CartaoDeColega({ indice, lutador, papel, onPress, palette, reduzido }: {
  indice: number; lutador: Lutador; papel: "aliado" | "adversario" | null; onPress: () => void; palette: ProfileShellPalette; reduzido: boolean;
}) {
  const entrada = useEntrada(reduzido, Math.min(indice, 10) * 45);
  const cor = papel === "aliado" ? palette.accent : papel === "adversario" ? corDoRival(palette.accent) : palette.border;
  return (
    <Animated.View style={[s.colegaCaixa, entrada]}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: Boolean(papel) }}
        accessibilityLabel={`${lutador.nome}${lutador.online ? ", online" : ""}${papel === "aliado" ? ", sua dupla" : papel === "adversario" ? ", adversário" : ""}`}
        style={[s.colega, { borderColor: cor, backgroundColor: FUNDO_DO_CARTAO, borderWidth: papel ? 2 : 1 }]}>
        <RostoNaArena lutador={lutador} tamanho={48} cor={papel ? cor : palette.borderStrong} palette={palette} reduzido={reduzido} />
        {lutador.online ? <View style={[s.online, { borderColor: palette.background }]} /> : null}
        {papel ? (
          <View style={[s.selo, { backgroundColor: cor }]}>
            <MaterialCommunityIcons name={papel === "aliado" ? "account-multiple" : "sword-cross"} size={12} color={palette.background} />
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

function CartaoDeGuilda({ indice, nome, membros, ativo, onPress, palette, reduzido }: {
  indice: number; nome: string; membros: number; ativo: boolean; onPress: () => void; palette: ProfileShellPalette; reduzido: boolean;
}) {
  const entrada = useEntrada(reduzido, indice * 70);
  return (
    <Animated.View style={[s.guildaCaixa, entrada]}>
      <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: ativo }} accessibilityLabel={`${nome}, ${membros} ${membros === 1 ? "membro" : "membros"}`}
        style={[s.guilda, { borderColor: ativo ? corDoRival(palette.accent) : palette.border, backgroundColor: FUNDO_DO_CARTAO, borderWidth: ativo ? 2 : 1 }]}>
        <MaterialCommunityIcons name="shield-half-full" size={30} color={ativo ? corDoRival(palette.accent) : palette.textMuted} />
        <Text numberOfLines={2} style={[s.guildaNome, { color: palette.text }]}>{nome}</Text>
        <Text style={[s.dica, { color: palette.textMuted }]}>{membros} {membros === 1 ? "membro" : "membros"}</Text>
      </Pressable>
    </Animated.View>
  );
}

function BotaoPartidaRapida({ girando, guilda, onPress, palette, reduzido }: { girando: boolean; guilda: boolean; onPress: () => void; palette: ProfileShellPalette; reduzido: boolean }) {
  const giro = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!girando || reduzido) return;
    giro.setValue(0);
    // Balança como um dado na mão, em vez de girar inteiro: girando, o ícone virava um borrão.
    const anim = Animated.loop(Animated.sequence([
      Animated.timing(giro, { toValue: 1, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: NATIVO }),
      Animated.timing(giro, { toValue: -1, duration: 240, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVO }),
      Animated.timing(giro, { toValue: 0, duration: 120, easing: Easing.in(Easing.quad), useNativeDriver: NATIVO }),
    ]));
    anim.start();
    return () => {
      anim.stop();
      giro.setValue(0);
    };
  }, [girando, reduzido, giro]);
  return (
    <Pressable onPress={onPress} disabled={girando} accessibilityRole="button" accessibilityLabel={guilda ? "Partida rápida: sortear a guilda rival" : "Partida rápida: sortear colegas da turma, quem está online primeiro"}
      style={[s.rapida, { borderColor: palette.accent, backgroundColor: FUNDO_DO_CARTAO }]}>
      <Animated.View style={[s.rapidaIcone, { backgroundColor: palette.accent, transform: [{ rotate: giro.interpolate({ inputRange: [-1, 1], outputRange: ["-18deg", "18deg"] }) }, { scale: giro.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.08, 1, 1.08] }) }] }]}>
        <MaterialCommunityIcons name="dice-5" size={30} color={palette.background} />
      </Animated.View>
      <View style={s.formatoTexto}>
        <Text style={[s.rapidaTitulo, { color: palette.accent }]}>{girando ? "Procurando..." : "Partida rápida"}</Text>
        <Text style={[s.formatoDescricao, { color: palette.textMuted }]}>{guilda ? "Sorteia uma guilda da turma." : "Sorteia colegas da turma, quem está online primeiro."}</Text>
      </View>
    </Pressable>
  );
}

function BotaoComecar({ pronta, enviando, onPress, palette, reduzido, icone }: { pronta: boolean; enviando: boolean; onPress: () => void; palette: ProfileShellPalette; reduzido: boolean; icone: Icone }) {
  const pulso = usePulso(reduzido, pronta, 1.03, 1300);
  const brilho = useRef(new Animated.Value(1)).current;
  useEffect(() => { if (pronta) estalar(brilho, reduzido, 1.06); }, [pronta, reduzido, brilho]);
  const ligado = pronta || enviando;
  return (
    <Animated.View style={{ transform: [{ scale: pulso.escala }, { scale: brilho }] }}>
      {/* Desligado é sólido, com borda: botão translúcido sobre o cenário deixava o texto ilegível. */}
      <Pressable disabled={!pronta} onPress={onPress} accessibilityRole="button" accessibilityLabel="Começar a partida" accessibilityState={{ disabled: !pronta, busy: enviando }}
        style={[s.comecar, ligado
          ? { backgroundColor: palette.accent, shadowColor: palette.accent }
          : { backgroundColor: FUNDO_DO_CARTAO, borderWidth: 1, borderColor: palette.borderStrong, shadowOpacity: 0 }]}>
        {enviando ? <ActivityIndicator color={palette.background} /> : (
          <>
            <MaterialCommunityIcons name={icone} size={22} color={ligado ? palette.background : palette.textMuted} />
            <Text style={[s.comecarTexto, { color: ligado ? palette.background : palette.textMuted }]}>Começar</Text>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

/** O confronto entrando antes da partida: cada lado vem da sua borda e o VS cai no meio. */
function IntroDoConfronto({ esquerda, direita, nomeEsquerda, nomeDireita, palette, reduzido }: {
  esquerda: Lutador[]; direita: Lutador[]; nomeEsquerda: string | null; nomeDireita: string | null; palette: ProfileShellPalette; reduzido: boolean;
}) {
  const v = useRef(new Animated.Value(reduzido ? 1 : 0)).current;
  const vs = useRef(new Animated.Value(reduzido ? 1 : 3)).current;
  const flash = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido) return;
    Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.exp), useNativeDriver: NATIVO }),
      Animated.parallel([
        Animated.timing(vs, { toValue: 1, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: NATIVO }),
        Animated.sequence([Animated.delay(240), Animated.timing(flash, { toValue: 1, duration: 60, useNativeDriver: NATIVO }), Animated.timing(flash, { toValue: 0, duration: 320, useNativeDriver: NATIVO })]),
      ]),
    ]).start();
  }, [reduzido, v, vs, flash]);
  const lado = (lutadores: Lutador[], nome: string | null, cor: string) => (
    <View style={s.introLado}>
      {nome ? <Escudo nome={nome} cor={cor} palette={palette} /> : lutadores.map((l) => <RostoNaArena key={l.alunoId} lutador={l} tamanho={lutadores.length > 1 ? 70 : 92} cor={cor} palette={palette} reduzido />)}
    </View>
  );
  return (
    <View style={[StyleSheet.absoluteFill, s.intro]} accessibilityLiveRegion="polite" accessibilityLabel="A partida vai começar">
      <Animated.View style={[s.introFaixa, { backgroundColor: palette.accentMuted, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-500, 0] }) }] }]}>
        {lado(esquerda, nomeEsquerda, palette.accent)}
      </Animated.View>
      <Animated.View style={{ opacity: vs.interpolate({ inputRange: [1, 3], outputRange: [1, 0] }), transform: [{ scale: vs }] }}>
        <Text style={[s.introVs, { color: palette.accent, textShadowColor: palette.accent }]}>VS</Text>
      </Animated.View>
      <Animated.View style={[s.introFaixa, { backgroundColor: "rgba(255,122,107,0.16)", transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [500, 0] }) }] }]}>
        {lado(direita, nomeDireita, corDoRival(palette.accent))}
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "#ffffff", opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }]} />
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, width: "100%", maxWidth: 820, alignSelf: "center" },
  topo: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  botaoTopo: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: "center", justifyContent: "center", backgroundColor: FUNDO_DA_PECA },
  topoTexto: { flex: 1 },
  titulo: { fontFamily: FontFamily.inikaBold, fontSize: 24 },
  subtitulo: { fontSize: 12, marginTop: 2 },
  rolagem: { padding: 16, paddingBottom: 32, gap: 18 },
  confronto: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 190, paddingVertical: 14 },
  ladoConfronto: { flex: 1, flexDirection: "row", justifyContent: "center", alignItems: "flex-start", gap: 8 },
  escudo: { alignItems: "center", gap: 6, maxWidth: 140 },
  escudoIcone: { width: 76, height: 76, borderRadius: 22, borderWidth: 2, alignItems: "center", justifyContent: "center", backgroundColor: FUNDO_DA_PECA },
  escudoNome: { fontFamily: FontFamily.inikaBold, fontSize: 14, textAlign: "center" },
  bloco: { gap: 12 },
  rotulo: { fontSize: 11, letterSpacing: 1.2, fontFamily: FontFamily.poppinsExtraBold },
  dica: { fontSize: 12, lineHeight: 17 },
  formato: { flexDirection: "row", alignItems: "center", gap: 14, borderWidth: 1.5, borderRadius: 20, padding: 16, minHeight: 92 },
  formatoIcone: { width: 58, height: 58, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  formatoTexto: { flex: 1, gap: 3 },
  formatoTitulo: { fontFamily: FontFamily.inikaBold, fontSize: 19 },
  formatoDescricao: { fontFamily: FontFamily.interMedium, fontSize: 13, lineHeight: 18 },
  formacao: { flexDirection: "row", alignItems: "center", gap: 6 },
  formacaoLado: { gap: 4 },
  formacaoVs: { fontSize: 12, fontWeight: "800" },
  ponto: { width: 10, height: 10, borderRadius: 5 },
  modos: { flexDirection: "row", gap: 8 },
  modo: { flex: 1, alignItems: "center", gap: 4, borderWidth: 1.5, borderRadius: 16, paddingVertical: 12, minHeight: 72, justifyContent: "center" },
  modoRotulo: { fontFamily: FontFamily.interMedium, fontSize: 13, fontWeight: "700" },
  rapidaIcone: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  rapida: { flexDirection: "row", alignItems: "center", gap: 14, borderWidth: 1.5, borderRadius: 18, padding: 14, minHeight: 70 },
  rapidaTitulo: { fontFamily: FontFamily.interMedium, fontSize: 16, fontWeight: "800" },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  colegaCaixa: { width: 96 },
  colega: { alignItems: "center", borderWidth: 1.5, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 4 },
  online: { position: "absolute", top: 10, right: 20, width: 12, height: 12, borderRadius: 6, borderWidth: 2, backgroundColor: "#62db9b" },
  selo: { position: "absolute", top: 8, left: 12, width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  guildaCaixa: { width: 150 },
  guilda: { alignItems: "center", gap: 6, borderWidth: 1.5, borderRadius: 18, padding: 14 },
  guildaNome: { fontFamily: FontFamily.inikaBold, fontSize: 14, textAlign: "center" },
  rodape: { borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, gap: 8 },
  aviso: { fontSize: 13, textAlign: "center" },
  comecar: { minHeight: 56, borderRadius: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, shadowOpacity: 0.6, shadowRadius: 16, shadowOffset: { width: 0, height: 0 } },
  comecarTexto: { fontFamily: FontFamily.inikaBold, fontSize: 19 },
  intro: { backgroundColor: "rgba(0,0,0,0.82)", alignItems: "center", justifyContent: "center", gap: 18 },
  introFaixa: { width: "100%", paddingVertical: 20, alignItems: "center" },
  introLado: { flexDirection: "row", gap: 16, justifyContent: "center" },
  introVs: { fontFamily: FontFamily.inikaBold, fontSize: 64, textShadowRadius: 22, textShadowOffset: { width: 0, height: 0 } },
});
