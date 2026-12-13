import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { BotaoContinuar, CampoDeBusca, LinhaDoResumo, OpcaoDaEtapa, TelaEmEtapas } from "@/components/etapas/TelaEmEtapas";
import { FontFamily } from "@/styles/GlobalStyle";
import {
  argumentosDeCriacao,
  mensagemDaArena,
  QUANTIDADE_DA_ARENA,
  validarNovoDesafio,
  type FormatoDaArena,
  type ModoDaArena,
  type NovoDesafio,
} from "@/services/social/arenaModel";
import {
  etapaDaVaga,
  etapasDaArena,
  faltaNaEtapaDaArena,
  filtrarPorBusca,
  ordenarPessoas,
  sortearVagasVazias,
  type EtapaDaArena,
} from "@/services/social/etapasModel";
import { criarDesafioNaArena } from "@/services/social/guildService";
import {
  ocupanteDaVaga,
  ocuparVaga,
  papelDoColega,
  ROTULO_DO_FORMATO,
  vagasDoFormato,
  type Vaga,
} from "@/services/social/partidaModel";
import { avisarFalha } from "@/services/saude/medicao";
import type { ProfileShellPalette } from "@/utils/profileShellTheme";
import { esperar, estalar, NATIVO, useEntrada, usePulso } from "./animacoes";
import { corDoRival, EmblemaVs, PalcoDaArena, RostoNaArena, type Lutador } from "./pecas";
import { FundoDoBotao, HaloDaEscolha, LuzDaPeca } from "@/components/etapas/efeitos";
import { superficiesDaEtapa } from "@/components/etapas/superficies";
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

const TITULO: Record<EtapaDaArena, string> = {
  formato: "Quem joga?",
  modo: "Como se vence?",
  dupla: "Escolha sua dupla",
  adversarios: "Escolha os adversários",
  confirmar: "Tudo pronto?",
};

type Props = {
  classeDaRota: string | string[] | undefined;
  /** O "Desafiar" do cartão do amigo chega com o duelo e o colega já escolhidos. */
  formatoInicial?: string;
  adversarioInicial?: string;
};

/**
 * O lobby da Arena (`/arena`), em etapas (spec `2026-12-12-social-em-etapas-design.md`): formato,
 * modo, a dupla (só no 2x2), os adversários e a confirmação, uma decisão por página. O confronto
 * fica no topo e vai se montando a cada etapa. "Começar" manda o mesmo convite de sempre
 * (`arena_desafio_criar`), mostra o confronto entrando e leva direto à partida, porque quem cria já
 * está aceito e pode jogar enquanto o outro lado não aceita.
 */
export function TelaDoLobby({ classeDaRota, formatoInicial, adversarioInicial }: Props) {
  const dados = useDadosDaArena(classeDaRota);
  const { classeId, meuId, eu, profile, palette, reduzido, pessoas, guildas, pronto, lutadorDe } = dados;
  const minhaGuilda = guildas.find((g) => g.souMembro) ?? null;
  const rivais = useMemo(() => guildas.filter((g) => !g.souMembro && g.membrosAtivos > 0), [guildas]);
  const colegas = useMemo(() => ordenarPessoas(pessoas.filter((p) => p.status !== "blocked" && p.alunoId !== meuId)), [pessoas, meuId]);

  const inicial = (formato: FormatoDaArena): NovoDesafio => ({ formato, aliado: null, adversarios: [], guildaId: minhaGuilda?.id ?? null, guildaRival: null });
  const formatoDaRota = FORMATOS.some((f) => f.key === formatoInicial) ? (formatoInicial as FormatoDaArena) : null;
  const [etapa, setEtapa] = useState<EtapaDaArena>(formatoDaRota ? "modo" : "formato");
  const [novo, setNovo] = useState<NovoDesafio>(() => ({ ...inicial(formatoDaRota ?? "solo"), adversarios: adversarioInicial ? [adversarioInicial] : [] }));
  const [modo, setModo] = useState<ModoDaArena>("precisao");
  const [busca, setBusca] = useState("");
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

  const etapas = etapasDaArena(novo.formato);
  const indice = Math.max(0, etapas.indexOf(etapa));
  const visto = previa ?? novo;
  const problema = validarNovoDesafio(novo, meuId);
  const pronta = !problema && !enviando && !previa;

  function irPara(e: EtapaDaArena) {
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    setBusca("");
    setErro(null);
    setEtapa(e);
  }
  const avancar = () => irPara(etapas[Math.min(indice + 1, etapas.length - 1)]);
  const voltar = () => (indice === 0 || (formatoDaRota && etapa === "modo") ? router.back() : irPara(etapas[indice - 1]));

  function escolherFormato(f: FormatoDaArena) {
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    if (f !== novo.formato) setNovo(inicial(f));
  }

  /** Na etapa da dupla, tocar escolhe (ou tira) a dupla. Na dos adversários, entra na próxima vaga. */
  function tocarColega(alunoId: string) {
    if (previa) return;
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    setErro(null);
    if (etapa === "dupla") {
      setNovo(novo.aliado === alunoId ? { ...novo, aliado: null } : ocuparVaga(novo, { lado: "aliado", indice: 0 }, alunoId));
      return;
    }
    if (novo.adversarios.includes(alunoId)) {
      setNovo({ ...novo, adversarios: novo.adversarios.filter((x) => x !== alunoId) });
      return;
    }
    const max = novo.formato === "dupla" ? 2 : 1;
    // Com as vagas cheias, o tocado entra no lugar do primeiro escolhido.
    const adversarios = novo.adversarios.length < max ? [...novo.adversarios, alunoId] : [...novo.adversarios.slice(1), alunoId];
    setNovo({ ...novo, adversarios });
  }

  /** Partida rápida: os rostos giram nas vagas vazias e param no sorteio, como o matchmaking. */
  function buscaAleatoria() {
    if (previa) return;
    setErro(null);
    const candidatos = colegas.filter((c) => c.alunoId !== novo.aliado);
    const final = sortearVagasVazias(novo, candidatos, rivais);
    if (reduzido || (novo.formato !== "guilda" && candidatos.length < 2) || (novo.formato === "guilda" && rivais.length < 2)) {
      setNovo(final);
      return;
    }
    let giros = 0;
    roleta.current = setInterval(() => {
      giros += 1;
      setPrevia(sortearVagasVazias(novo, candidatos, rivais));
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

  const formato = FORMATOS.find((f) => f.key === novo.formato) ?? FORMATOS[0];
  const guildaRival = rivais.find((g) => g.id === visto.guildaRival) ?? null;
  const modoEscolhido = MODOS.find((m) => m.key === modo) ?? MODOS[0];
  // A dupla não aparece entre os adversários, e os adversários não aparecem na escolha da dupla.
  const naLista = colegas.filter((p) => (etapa === "dupla" ? !novo.adversarios.includes(p.alunoId) : p.alunoId !== novo.aliado));
  const achados = filtrarPorBusca(naLista, busca, (p) => [p.nome, p.apelido]);
  const guildasAchadas = filtrarPorBusca(rivais, busca, (g) => [g.nome]);
  const nomes = (ids: (string | null)[]) => ids.map((id) => lutadorDe(id)?.nome).filter(Boolean).join(" e ") || "—";
  const falta = faltaNaEtapaDaArena(etapa, novo) ?? (etapa === "formato" && novo.formato === "guilda" && !minhaGuilda ? "Entre numa guilda para jogar guilda x guilda." : null);

  const rodape = etapa === "confirmar" ? (
    <>
      {erro ?? problema ? <Text style={[s.aviso, { color: erro ? palette.text : palette.textMuted }]}>{erro ?? problema}</Text> : null}
      <BotaoComecar pronta={pronta} enviando={enviando} onPress={() => void comecar()} palette={palette} reduzido={reduzido} icone={formato.icone} />
    </>
  ) : <BotaoContinuar falta={falta} onPress={avancar} palette={palette} />;

  return (
    <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
      <TelaEmEtapas
        etapa={indice}
        total={etapas.length}
        jogo={etapa === "formato" ? "Arena" : `Arena · ${ROTULO_DO_FORMATO[novo.formato]}`}
        titulo={etapa === "adversarios" && novo.formato === "guilda" ? "Escolha a guilda rival" : etapa === "adversarios" && novo.formato === "solo" ? "Escolha o adversário" : TITULO[etapa]}
        ajuda={etapa === "formato" ? `${QUANTIDADE_DA_ARENA} questões, uma tentativa cada. Vale Elo.` : etapa === "confirmar" ? "Toque numa vaga ou numa linha para mudar." : undefined}
        onVoltar={voltar}
        rodape={rodape}
        palette={palette}
        reduzido={reduzido}
      >
        <Confronto
          novo={visto}
          passo={etapa === "formato" ? "modo" : "montar"}
          eu={eu}
          lutadorDe={lutadorDe}
          minhaGuilda={minhaGuilda?.nome ?? null}
          guildaRival={guildaRival?.nome ?? null}
          alvo={null}
          onVaga={(v) => irPara(etapaDaVaga(v))}
          clicavel={etapa === "confirmar"}
          girando={Boolean(previa)}
          compacto={etapa !== "confirmar" && etapa !== "formato"}
          palette={palette}
          reduzido={reduzido}
        />

        {etapa === "formato" ? (
          <View style={s.bloco}>
            {FORMATOS.map((f, i) => (
              <CartaoDeFormato key={f.key} indice={i} formato={f} ativo={novo.formato === f.key} bloqueado={f.key === "guilda" && !minhaGuilda} onPress={() => escolherFormato(f.key)} palette={palette} reduzido={reduzido} />
            ))}
            {!minhaGuilda && pronto ? <Text style={[s.dica, { color: palette.textMuted }]}>Guilda x guilda abre quando você entra numa guilda (aba Social, Guildas).</Text> : null}
          </View>
        ) : null}

        {etapa === "modo" ? (
          <View style={s.bloco}>
            {MODOS.map((m, i) => (
              <OpcaoDaEtapa key={m.key} indice={i} icone={m.icone} rotulo={m.rotulo} texto={m.texto} ativa={modo === m.key} onPress={() => setModo(m.key)} palette={palette} reduzido={reduzido} />
            ))}
          </View>
        ) : null}

        {etapa === "dupla" || etapa === "adversarios" ? (
          <View style={s.bloco}>
            {etapa === "adversarios" ? <BotaoPartidaRapida girando={Boolean(previa)} guilda={novo.formato === "guilda"} onPress={buscaAleatoria} palette={palette} reduzido={reduzido} /> : null}
            {novo.formato === "guilda" ? (
              <>
                <CampoDeBusca valor={busca} onMudar={setBusca} rotulo="Buscar guilda pelo nome" achados={guildasAchadas.length} total={rivais.length} palette={palette} />
                <View style={s.grade}>
                  {guildasAchadas.map((g, i) => (
                    <CartaoDeGuilda key={g.id} indice={i} nome={g.nome} membros={g.membrosAtivos} ativo={visto.guildaRival === g.id}
                      onPress={() => setNovo({ ...novo, guildaRival: novo.guildaRival === g.id ? null : g.id })} palette={palette} reduzido={reduzido} />
                  ))}
                  {!rivais.length ? <Text style={[s.dica, { color: palette.textMuted }]}>Nenhuma outra guilda com membros na turma.</Text> : null}
                </View>
              </>
            ) : (
              <>
                <CampoDeBusca valor={busca} onMudar={setBusca} rotulo="Buscar colega pelo nome" achados={achados.length} total={naLista.length} palette={palette} />
                <View style={s.grade}>
                  {achados.map((p, i) => (
                    <CartaoDeColega key={p.alunoId} indice={i} lutador={lutadorDe(p.alunoId)!} amigo={p.status === "friend"} papel={papelDoColega(visto, p.alunoId)} onPress={() => tocarColega(p.alunoId)} palette={palette} reduzido={reduzido} />
                  ))}
                  {!naLista.length ? (pronto ? <Text style={[s.dica, { color: palette.textMuted }]}>Nenhum colega disponível na turma.</Text> : <ActivityIndicator color={palette.accent} />) : null}
                </View>
              </>
            )}
          </View>
        ) : null}

        {etapa === "confirmar" ? (
          <View style={s.bloco}>
            <LinhaDoResumo rotulo="FORMATO" valor={ROTULO_DO_FORMATO[novo.formato]} onPress={() => irPara("formato")} palette={palette} />
            <LinhaDoResumo rotulo="MODO" valor={`${modoEscolhido.rotulo}: ${modoEscolhido.texto}`} onPress={() => irPara("modo")} palette={palette} />
            {novo.formato === "dupla" ? <LinhaDoResumo rotulo="SUA DUPLA" valor={nomes([novo.aliado])} onPress={() => irPara("dupla")} palette={palette} /> : null}
            <LinhaDoResumo rotulo={novo.formato === "guilda" ? "GUILDA RIVAL" : "ADVERSÁRIOS"} valor={novo.formato === "guilda" ? guildaRival?.nome ?? "—" : nomes(novo.adversarios)} onPress={() => irPara("adversarios")} palette={palette} />
            <LinhaDoResumo rotulo="PARTIDA" valor={`${QUANTIDADE_DA_ARENA} questões, uma tentativa cada. Vale Elo.`} palette={palette} />
          </View>
        ) : null}
      </TelaEmEtapas>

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
      <View style={[s.escudoIcone, { backgroundColor: superficiesDaEtapa(palette).recuo, borderColor: vazio ? superficiesDaEtapa(palette).contorno : cor, borderStyle: vazio ? "dashed" : "solid" }]}>
        <MaterialCommunityIcons name="shield-half-full" size={38} color={vazio ? palette.textMuted : cor} />
      </View>
      <Text numberOfLines={2} style={[s.escudoNome, { color: vazio ? palette.textMuted : palette.text }]}>{nome ?? "?"}</Text>
    </View>
  );
}

function Confronto({
  novo, passo, eu, lutadorDe, minhaGuilda, guildaRival, alvo, onVaga, clicavel, girando, compacto, palette, reduzido,
}: {
  novo: NovoDesafio;
  passo: "modo" | "montar";
  eu: Lutador | null;
  lutadorDe: (id: string | null) => Lutador | null;
  minhaGuilda: string | null;
  guildaRival: string | null;
  alvo: Vaga | null;
  onVaga: (v: Vaga) => void;
  /** Só na confirmação a vaga é tocável: leva à etapa que a preenche. */
  clicavel: boolean;
  girando: boolean;
  /** Nas etapas de escolha o confronto encolhe, para a lista caber na tela. */
  compacto: boolean;
  palette: ProfileShellPalette;
  reduzido: boolean;
}) {
  const entrada = useEntrada(reduzido, 0, `${passo}-${novo.formato}`);
  const vagas = passo === "modo" ? [] : vagasDoFormato(novo.formato);
  const grande = compacto ? 64 : 92;
  const pequeno = compacto ? 52 : 64;
  const ehAlvo = (v: Vaga) => alvo?.lado === v.lado && alvo.indice === v.indice;
  const vaga = (v: Vaga) => (
    <RostoNaArena
      key={`${v.lado}-${v.indice}`}
      lutador={lutadorDe(ocupanteDaVaga(novo, v))}
      tamanho={novo.formato === "dupla" ? pequeno : grande}
      cor={v.lado === "aliado" ? palette.accent : corDoRival(palette.accent)}
      palette={palette}
      reduzido={reduzido}
      ativa={ehAlvo(v) || girando}
      onPress={clicavel ? () => onVaga(v) : undefined}
      rotuloVazio={v.lado === "aliado" ? "Vaga da sua dupla" : "Vaga do adversário"}
    />
  );
  const guilda = passo === "montar" && novo.formato === "guilda";
  return (
    <Animated.View style={[s.confronto, compacto && s.confrontoCompacto, entrada]}>
      <View style={s.ladoConfronto}>
        {guilda ? <Escudo nome={minhaGuilda} cor={palette.accent} palette={palette} /> : (
          <>
            <RostoNaArena lutador={eu} tamanho={novo.formato === "dupla" && passo === "montar" ? pequeno : grande} cor={palette.accent} palette={palette} reduzido={reduzido} />
            {vagas.filter((v) => v.lado === "aliado").map(vaga)}
          </>
        )}
      </View>
      <EmblemaVs palette={palette} reduzido={reduzido} tamanho={compacto ? 52 : 68} />
      <View style={s.ladoConfronto}>
        {guilda ? <Escudo nome={guildaRival} cor={corDoRival(palette.accent)} palette={palette} vazio={!guildaRival} /> : passo === "modo" ? (
          <RostoNaArena lutador={null} tamanho={grande} cor={corDoRival(palette.accent)} palette={palette} reduzido={reduzido} rotuloVazio="Adversário" />
        ) : vagas.filter((v) => v.lado === "adversario").map(vaga)}
      </View>
    </Animated.View>
  );
}

// ── Cartões ──────────────────────────────────────────────────────────────────────────────

function CartaoDeFormato({ indice, formato, ativo, bloqueado, onPress, palette, reduzido }: {
  indice: number; formato: (typeof FORMATOS)[number]; ativo: boolean; bloqueado: boolean; onPress: () => void; palette: ProfileShellPalette; reduzido: boolean;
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
        accessibilityRole="radio" accessibilityState={{ checked: ativo, disabled: bloqueado }} accessibilityLabel={`${rotulo}. ${bloqueado ? "Entre numa guilda para jogar." : formato.texto}`}
        style={[s.formato, { borderColor: ativo ? superficiesDaEtapa(palette).contornoAtivo : superficiesDaEtapa(palette).contorno, borderWidth: ativo ? 2.5 : 1, backgroundColor: ativo ? superficiesDaEtapa(palette).pecaAtiva : superficiesDaEtapa(palette).peca, opacity: bloqueado ? 0.65 : 1 }]}>
        <HaloDaEscolha ativa={ativo} palette={palette} reduzido={reduzido} raio={20} />
        <LuzDaPeca palette={palette} raio={20} />
        <View style={[s.formatoIcone, { backgroundColor: ativo ? palette.accent : superficiesDaEtapa(palette).recuo }]}>
          <MaterialCommunityIcons name={bloqueado ? "lock-outline" : formato.icone} size={30} color={ativo ? palette.background : palette.accent} />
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

function CartaoDeColega({ indice, lutador, amigo, papel, onPress, palette, reduzido }: {
  indice: number; lutador: Lutador; amigo: boolean; papel: "aliado" | "adversario" | null; onPress: () => void; palette: ProfileShellPalette; reduzido: boolean;
}) {
  const entrada = useEntrada(reduzido, Math.min(indice, 10) * 45);
  const cor = papel === "aliado" ? palette.accent : papel === "adversario" ? corDoRival(palette.accent) : superficiesDaEtapa(palette).contorno;
  return (
    <Animated.View style={[s.colegaCaixa, entrada]}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: Boolean(papel) }}
        accessibilityLabel={`${lutador.nome}${lutador.online ? ", online" : ""}${amigo ? ", amigo" : ""}${papel === "aliado" ? ", sua dupla" : papel === "adversario" ? ", adversário" : ""}`}
        style={[s.colega, { borderColor: cor, backgroundColor: papel ? superficiesDaEtapa(palette).pecaAtiva : superficiesDaEtapa(palette).peca, borderWidth: papel ? 2 : 1 }]}>
        <LuzDaPeca palette={palette} raio={18} />
        <RostoNaArena lutador={lutador} tamanho={48} cor={papel ? cor : superficiesDaEtapa(palette).contorno} palette={palette} reduzido={reduzido} />
        {lutador.online ? <View style={[s.online, { borderColor: palette.background }]} /> : null}
        {amigo ? <Text style={[s.amigo, { color: palette.textMuted }]}>Amigo</Text> : null}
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
        style={[s.guilda, { borderColor: ativo ? corDoRival(palette.accent) : superficiesDaEtapa(palette).contorno, backgroundColor: ativo ? superficiesDaEtapa(palette).pecaAtiva : superficiesDaEtapa(palette).peca, borderWidth: ativo ? 2 : 1 }]}>
        <HaloDaEscolha ativa={ativo} palette={palette} reduzido={reduzido} />
        <LuzDaPeca palette={palette} raio={18} />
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
    <Pressable onPress={onPress} disabled={girando} accessibilityRole="button" accessibilityLabel={guilda ? "Partida rápida: sortear a guilda rival" : "Partida rápida: sortear as vagas que faltam, quem está online primeiro"}
      style={[s.rapida, { borderColor: superficiesDaEtapa(palette).contornoAtivo, backgroundColor: superficiesDaEtapa(palette).peca }]}>
      <HaloDaEscolha ativa palette={palette} reduzido={reduzido} />
      <LuzDaPeca palette={palette} raio={18} />
      <Animated.View style={[s.rapidaIcone, { backgroundColor: palette.accent, transform: [{ rotate: giro.interpolate({ inputRange: [-1, 1], outputRange: ["-18deg", "18deg"] }) }, { scale: giro.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.08, 1, 1.08] }) }] }]}>
        <MaterialCommunityIcons name="dice-5" size={30} color={palette.background} />
      </Animated.View>
      <View style={s.formatoTexto}>
        <Text style={[s.rapidaTitulo, { color: palette.accent }]}>{girando ? "Procurando..." : "Partida rápida"}</Text>
        <Text style={[s.formatoDescricao, { color: palette.textMuted }]}>{guilda ? "Sorteia uma guilda da turma." : "Sorteia as vagas que faltam, quem está online primeiro."}</Text>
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
          : { backgroundColor: superficiesDaEtapa(palette).peca, borderWidth: 1, borderColor: superficiesDaEtapa(palette).contorno, shadowOpacity: 0 }]}>
        {ligado ? <FundoDoBotao palette={palette} reduzido={reduzido} /> : null}
        {enviando ? <ActivityIndicator color={palette.background} /> : (
          <>
            <MaterialCommunityIcons name={icone} size={22} color={ligado ? palette.background : superficiesDaEtapa(palette).textoApagado} />
            <Text style={[s.comecarTexto, { color: ligado ? palette.background : superficiesDaEtapa(palette).textoApagado }]}>Começar</Text>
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
  confronto: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 190, paddingVertical: 14 },
  confrontoCompacto: { minHeight: 130, paddingVertical: 4 },
  amigo: { fontSize: 11, fontFamily: FontFamily.interMedium, marginTop: 2 },
  ladoConfronto: { flex: 1, flexDirection: "row", justifyContent: "center", alignItems: "flex-start", gap: 8 },
  escudo: { alignItems: "center", gap: 6, maxWidth: 140 },
  escudoIcone: { width: 76, height: 76, borderRadius: 22, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  escudoNome: { fontFamily: FontFamily.inikaBold, fontSize: 14, textAlign: "center" },
  bloco: { gap: 12 },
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
  aviso: { fontSize: 13, textAlign: "center" },
  comecar: { minHeight: 56, borderRadius: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, shadowOpacity: 0.6, shadowRadius: 16, shadowOffset: { width: 0, height: 0 } },
  comecarTexto: { fontFamily: FontFamily.inikaBold, fontSize: 19 },
  intro: { backgroundColor: "rgba(0,0,0,0.82)", alignItems: "center", justifyContent: "center", gap: 18 },
  introFaixa: { width: "100%", paddingVertical: 20, alignItems: "center" },
  introLado: { flexDirection: "row", gap: 16, justifyContent: "center" },
  introVs: { fontFamily: FontFamily.inikaBold, fontSize: 64, textShadowRadius: 22, textShadowOffset: { width: 0, height: 0 } },
});
