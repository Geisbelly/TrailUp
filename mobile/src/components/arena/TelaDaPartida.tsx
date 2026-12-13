import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { guardianFullImages } from "@/constants/profileImages";
import { FontFamily } from "@/styles/GlobalStyle";
import { mensagemDaArena, resultadoParaMim, type DesafioDaArena, type MeuElo } from "@/services/social/arenaModel";
import { proximaQuestao, respostaFoiCompetitiva, type DesafioEmJogo, type QuestaoDoDesafio } from "@/services/social/desafioModel";
import { carregarArena, carregarDesafio, responderDesafio } from "@/services/social/guildService";
import { faseDaPartida, ladosDoPlacar, ordemDaEspera, rotuloDoModo, ROTULO_DO_FORMATO, situacaoDoParticipante, type LadoDoPlacar } from "@/services/social/partidaModel";
import { avisarFalha } from "@/services/saude/medicao";
import type { ProfileShellPalette } from "@/utils/profileShellTheme";
import { estalar, NATIVO, tremer, useEntrada, usePulso } from "./animacoes";
import { CartaoPrincipal, FundoDoBotao, LuzDaPeca } from "@/components/etapas/efeitos";
import { pecaTingida, superficiesDaEtapa } from "@/components/etapas/superficies";
import { BarraDeEnergia, COR_ACERTO, COR_ERRO, corDoRival, EmblemaVs, PalcoDaArena, RostoNaArena, type Lutador } from "./pecas";
import { useDadosDaArena } from "./useDadosDaArena";

const ATENCAO = "#F5B544";
/** Enquanto espero os outros, de quanto em quanto tempo releio a partida. Só com a tela aberta. */
const RELEITURA_NA_ESPERA_MS = 15_000;
/** Quanto o acerto ou o erro fica na tela antes da próxima questão entrar. */
const PAUSA_DO_GOLPE_MS = 1_150;
/** Depois da pausa do golpe, quanto o gabarito ainda fica na tela para ser lido. */
const TEMPO_DE_LEITURA_DO_GABARITO_MS = 1800;

function ehBinaria(tipo: string | null): boolean {
  const t = (tipo ?? "").toLowerCase();
  return t.includes("verdadeiro") || t.includes("true") || t === "vf" || t === "booleano";
}

const vibrar = (tipo: "acerto" | "erro" | "impacto") => {
  if (Platform.OS === "web") return;
  if (tipo === "impacto") void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  else void Haptics.notificationAsync(tipo === "acerto" ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
};

type Escolha = { valor: string; estado: "enviando" | "certa" | "errada" } | null;

type Props = { id: string; classeDaRota: string | string[] | undefined; recemCriada?: boolean };

/**
 * A partida da Arena (`/arena/<id>`), em tela própria: o placar das duas equipes no alto (a barra
 * de energia enche com os acertos de cada lado, lidos de `arena_listar`), a questão da vez no meio
 * e, ao fim, o resultado com o Elo. Quem corrige, fecha a partida e mexe no Elo é o banco
 * (`desafio_responder`, `arena_encerrar`): a tela só mostra o que ele devolve, como fazia o
 * `DesafioModal`, que continua servindo o desafio cooperativo da guilda, no chat.
 */
export function TelaDaPartida({ id, classeDaRota, recemCriada = false }: Props) {
  const dados = useDadosDaArena(classeDaRota);
  const { classeId, meuId, profile, palette, reduzido, lutadorDe } = dados;
  const [desafio, setDesafio] = useState<DesafioEmJogo | null>(null);
  const [resumo, setResumo] = useState<DesafioDaArena | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [aviso, setAviso] = useState<string | null>(null);
  const [escolha, setEscolha] = useState<Escolha>(null);
  const [revelada, setRevelada] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [convite, setConvite] = useState(recemCriada);
  const abertaEm = useRef(0);
  const enviando = useRef(false);

  const carregar = useCallback(async () => {
    try {
      const [d, lista] = await Promise.all([carregarDesafio(id), classeId > 0 ? carregarArena(classeId) : Promise.resolve([] as DesafioDaArena[])]);
      setDesafio(d);
      setResumo(lista.find((x) => x.id === id) ?? null);
      if (!d) setAviso("Esta partida não está disponível para você.");
      return d;
    } catch (error) {
      avisarFalha("arena/carregar", "[Arena] Falha ao carregar a partida:", error);
      setAviso("Não foi possível abrir a partida.");
      return null;
    } finally {
      setCarregando(false);
    }
  }, [id, classeId]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const fase = desafio ? faseDaPartida(desafio) : null;
  const questao = desafio && fase === "jogar" ? proximaQuestao(desafio) : null;

  // O relógio da questão começa quando ela aparece: é daqui que sai o `tempo_ms` (o banco não sabe
  // quando a questão foi aberta), e é ele que desempata a Velocidade.
  useEffect(() => {
    if (questao) abertaEm.current = Date.now();
  }, [questao?.questaoId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Na espera, releio a partida de tempos em tempos para ver os outros andarem e o fim chegar.
  // Só com a tela em foco: fora dela ninguém está olhando.
  useFocusEffect(
    useCallback(() => {
      if (fase !== "aguardando") return;
      const t = setInterval(() => void carregar(), RELEITURA_NA_ESPERA_MS);
      return () => clearInterval(t);
    }, [fase, carregar]),
  );

  useEffect(() => {
    if (!convite) return;
    const t = setTimeout(() => setConvite(false), 6000);
    return () => clearTimeout(t);
  }, [convite]);

  async function responder(valor: string) {
    if (!desafio || !questao || enviando.current) return;
    const limpo = valor.trim();
    if (!limpo) return;
    enviando.current = true;
    setEscolha({ valor: limpo, estado: "enviando" });
    setAviso(null);
    vibrar("impacto");
    try {
      const r = await responderDesafio(desafio.id, questao.questaoId, limpo, Date.now() - abertaEm.current, true);
      if (!respostaFoiCompetitiva(r, true)) {
        setAviso("Este desafio é da guilda: jogue pelo chat.");
        setEscolha(null);
        return;
      }
      const certa = r.correta === true && r.registrada !== false;
      setEscolha({ valor: limpo, estado: certa ? "certa" : "errada" });
      vibrar(certa ? "acerto" : "erro");
      // No erro, a certa aparece assim que o banco a devolve (só depois de existir resposta minha),
      // junto com o "Errou", e fica o tempo do golpe mais o de leitura. Antes ela só surgia depois
      // da pausa e sumia em menos de 1 s.
      const pausa = new Promise((res) => setTimeout(res, reduzido ? 300 : PAUSA_DO_GOLPE_MS));
      if (!certa) {
        const d = await carregarDesafio(desafio.id);
        setRevelada(d?.questoes.find((q) => q.questaoId === questao.questaoId)?.respostaCorreta ?? null);
      }
      await pausa;
      if (!certa) await new Promise((res) => setTimeout(res, TEMPO_DE_LEITURA_DO_GABARITO_MS));
      setEscolha(null);
      setRevelada(null);
      setTexto("");
      await carregar();
    } catch (error) {
      avisarFalha("arena/responder", "[Arena] Falha ao responder:", error);
      setAviso(mensagemDaArena(error));
      setEscolha(null);
      await carregar();
    } finally {
      enviando.current = false;
    }
  }

  const lados = resumo ? ladosDoPlacar(resumo, meuId) : null;
  const ajudante = (p: { alunoId: string; nome: string }) => lutadorDe(p.alunoId, p.nome);
  const sup = superficiesDaEtapa(palette);

  return (
    <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
      <SafeAreaView style={s.tela} edges={["top", "bottom"]}>
        {/* O mesmo cartão principal das telas em etapas: o cenário fica na moldura em volta. */}
        <CartaoPrincipal palette={palette} reduzido={reduzido} style={s.base}>
        <View style={[s.topo, { borderBottomColor: sup.contorno }]}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Sair da partida. As respostas já dadas ficam valendo." hitSlop={10} style={[s.botaoTopo, { borderColor: sup.contorno, backgroundColor: sup.peca }]}>
            <MaterialCommunityIcons name="arrow-left" size={22} color={palette.text} />
          </Pressable>
          <View style={s.topoTexto}>
            <Text style={[s.titulo, { color: palette.text }]} accessibilityRole="header">{resumo ? ROTULO_DO_FORMATO[resumo.formato] ?? "Partida" : "Partida"}</Text>
            {resumo ? <Text style={[s.subtitulo, { color: palette.textMuted }]}>{rotuloDoModo(resumo.modo)} · {resumo.questoes} questões · vale Elo</Text> : null}
          </View>
        </View>

        {lados ? <Placar meu={lados.meu} rival={lados.rival} lutadorDe={ajudante} palette={palette} reduzido={reduzido} /> : null}

        <ScrollView contentContainerStyle={s.rolagem} showsVerticalScrollIndicator={false}>
          {carregando && !desafio ? <ActivityIndicator color={palette.accent} style={s.carregando} /> : null}

          {questao && desafio ? (
            <CartaoDaQuestao
              key={questao.questaoId}
              questao={questao}
              total={desafio.questoes.length}
              respondidas={desafio.questoes.filter((q) => q.minhaResposta !== null).map((q) => q.correta === true)}
              tempoSeg={desafio.params.tempoSeg}
              velocidade={desafio.modo === "velocidade"}
              escolha={escolha}
              revelada={revelada}
              texto={texto}
              onTexto={setTexto}
              onResponder={(v) => void responder(v)}
              palette={palette}
              reduzido={reduzido}
            />
          ) : null}

          {fase === "aguardando" && desafio && resumo ? (
            <Espera desafio={desafio} resumo={resumo} meuId={meuId} lutadorDe={ajudante} palette={palette} reduzido={reduzido} />
          ) : null}

          {fase === "encerrada" && desafio && resumo ? (
            <Resultado desafio={desafio} resumo={resumo} profile={profile} palette={palette} reduzido={reduzido} classeId={classeId} meuId={meuId} />
          ) : null}

          {aviso ? <Text style={[s.aviso, { color: palette.text }]}>{aviso}</Text> : null}

          {/* Abaixo do cartão, e não acima: ao sumir, a faixa não pode puxar as alternativas para
              cima no meio de um toque. */}
          {convite ? <Faixa texto="Convite enviado. A partida vale quando o outro lado aceitar, e você já pode jogar." palette={palette} reduzido={reduzido} /> : null}
        </ScrollView>
        </CartaoPrincipal>
      </SafeAreaView>
    </PalcoDaArena>
  );
}

// ── Placar ───────────────────────────────────────────────────────────────────────────────

function Placar({ meu, rival, lutadorDe, palette, reduzido }: { meu: LadoDoPlacar; rival: LadoDoPlacar; lutadorDe: (p: { alunoId: string; nome: string }) => Lutador | null; palette: ProfileShellPalette; reduzido: boolean }) {
  const golpe = useRef(new Animated.Value(0)).current;
  const anterior = useRef(rival.acertos);
  // O outro lado acertou desde a última leitura: o meu lado sente o golpe.
  useEffect(() => {
    if (rival.acertos > anterior.current) tremer(golpe, reduzido, 6);
    anterior.current = rival.acertos;
  }, [rival.acertos, reduzido, golpe]);
  const rostos = (lado: LadoDoPlacar, cor: string) => (
    <View style={s.placarRostos}>
      {lado.integrantes.slice(0, 4).map((p, i) => (
        <View key={p.alunoId} style={{ marginLeft: i ? -10 : 0 }}>
          {/* Em equipe os rostos se sobrepõem, e o nome embaixo de cada um se atropelaria: quem
              nomeia o lado é a linha da equipe, logo abaixo. */}
          <RostoNaArena lutador={lutadorDe(p)} tamanho={30} cor={cor} palette={palette} reduzido semNome={lado.integrantes.length > 1} />
        </View>
      ))}
    </View>
  );
  return (
    <Animated.View style={[s.placar, { borderColor: superficiesDaEtapa(palette).contorno, backgroundColor: superficiesDaEtapa(palette).recuo, transform: [{ translateX: golpe }] }]}
      accessible accessibilityLabel={`Placar: ${meu.nome} ${meu.acertos} acertos, ${rival.nome} ${rival.acertos} acertos.`}>
      <View style={s.placarLado}>
        <View style={s.placarCabeca}>
          {rostos(meu, palette.accent)}
          <Text style={[s.placarPontos, { color: palette.accent }]}>{meu.acertos}</Text>
        </View>
        {meu.integrantes.length > 1 ? <Text numberOfLines={1} style={[s.placarNome, { color: palette.text }]}>{meu.nome}</Text> : null}
        <BarraDeEnergia fracao={meu.energia} cor={palette.accent} palette={palette} reduzido={reduzido} />
      </View>
      <EmblemaVs palette={palette} reduzido={reduzido} tamanho={40} />
      <View style={[s.placarLado, s.placarLadoDireito]}>
        <View style={[s.placarCabeca, { flexDirection: "row-reverse" }]}>
          {rostos(rival, corDoRival(palette.accent))}
          <Text style={[s.placarPontos, { color: corDoRival(palette.accent) }]}>{rival.acertos}</Text>
        </View>
        {rival.integrantes.length > 1 ? <Text numberOfLines={1} style={[s.placarNome, { color: palette.text, textAlign: "right" }]}>{rival.nome}</Text> : null}
        <BarraDeEnergia fracao={rival.energia} cor={corDoRival(palette.accent)} palette={palette} reduzido={reduzido} invertida />
      </View>
    </Animated.View>
  );
}

function Faixa({ texto, palette, reduzido }: { texto: string; palette: ProfileShellPalette; reduzido: boolean }) {
  const entrada = useEntrada(reduzido);
  return (
    <Animated.View style={[s.faixa, { borderColor: superficiesDaEtapa(palette).contornoAtivo, backgroundColor: superficiesDaEtapa(palette).peca }, entrada]} accessibilityLiveRegion="polite">
      <MaterialCommunityIcons name="send-check" size={18} color={palette.accent} />
      <Text style={[s.faixaTexto, { color: palette.text }]}>{texto}</Text>
    </Animated.View>
  );
}

// ── Questão ──────────────────────────────────────────────────────────────────────────────

function Relogio({ segundos, velocidade, palette, reduzido }: { segundos: number; velocidade: boolean; palette: ProfileShellPalette; reduzido: boolean }) {
  const v = useRef(new Animated.Value(1)).current;
  const [resta, setResta] = useState(segundos);
  useEffect(() => {
    v.setValue(1);
    if (!reduzido) Animated.timing(v, { toValue: 0, duration: segundos * 1000, easing: Easing.linear, useNativeDriver: false }).start();
    const t = setInterval(() => setResta((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(t);
  }, [segundos, reduzido, v]);
  // O tempo é informativo: o banco não corta a resposta atrasada. Chegar a zero só muda a cor.
  const cor = resta <= segundos * 0.25 ? ATENCAO : palette.accent;
  return (
    <View style={s.relogio} accessibilityLabel={`${resta} segundos${velocidade ? ". No empate, vale quem respondeu mais rápido." : ""}`}>
      <MaterialCommunityIcons name="timer-sand" size={16} color={cor} />
      <View style={[s.relogioTrilho, { borderColor: superficiesDaEtapa(palette).contorno, backgroundColor: superficiesDaEtapa(palette).recuo }]}>
        <Animated.View style={{ height: "100%", borderRadius: 999, backgroundColor: cor, width: reduzido ? `${(resta / segundos) * 100}%` : v.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) }} />
      </View>
      <Text style={[s.relogioTexto, { color: cor }]}>{resta}s</Text>
    </View>
  );
}

function CartaoDaQuestao({
  questao, total, respondidas, tempoSeg, velocidade, escolha, revelada, texto, onTexto, onResponder, palette, reduzido,
}: {
  questao: QuestaoDoDesafio; total: number; respondidas: boolean[]; tempoSeg: number; velocidade: boolean; escolha: Escolha; revelada: string | null;
  texto: string; onTexto: (t: string) => void; onResponder: (v: string) => void; palette: ProfileShellPalette; reduzido: boolean;
}) {
  const { width } = useWindowDimensions();
  const entrada = useEntrada(reduzido, 60, questao.questaoId);
  const tremida = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const golpe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (escolha?.estado === "errada") {
      tremer(tremida, reduzido, 12);
      if (!reduzido) Animated.sequence([Animated.timing(flash, { toValue: 1, duration: 90, useNativeDriver: NATIVO }), Animated.timing(flash, { toValue: 0, duration: 520, useNativeDriver: NATIVO })]).start();
    }
    if (escolha?.estado === "certa" && !reduzido) {
      golpe.setValue(0);
      Animated.timing(golpe, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start();
    }
  }, [escolha?.estado, reduzido, tremida, flash, golpe]);

  const opcoes = ehBinaria(questao.tipo) ? ["Verdadeiro", "Falso"] : questao.alternativas;
  const largo = width >= 720;
  const ordem = respondidas.length + 1;

  return (
    <Animated.View style={[entrada, { transform: [...entrada.transform, { translateX: tremida }] }]}>
      <View style={[s.questao, { borderColor: superficiesDaEtapa(palette).contorno }]}>
        <View style={s.questaoTopo}>
          <View style={s.pips} accessibilityLabel={`Questão ${ordem} de ${total}`}>
            {Array.from({ length: total }, (_, i) => {
              const cor = i < respondidas.length ? (respondidas[i] ? COR_ACERTO : COR_ERRO) : i === respondidas.length ? palette.accent : superficiesDaEtapa(palette).contorno;
              return <View key={i} style={[s.pip, { backgroundColor: cor, width: i === respondidas.length ? 22 : 10 }]} />;
            })}
          </View>
          <Text style={[s.questaoOrdem, { color: palette.textMuted }]}>QUESTÃO {ordem}/{total}</Text>
        </View>
        <Relogio key={questao.questaoId} segundos={tempoSeg} velocidade={velocidade} palette={palette} reduzido={reduzido} />
        <Text style={[s.enunciado, { color: palette.text }]}>{questao.enunciado}</Text>

        {opcoes.length ? (
          <View style={[s.opcoes, largo && s.opcoesLargas]}>
            {opcoes.map((alt, i) => (
              <Opcao key={alt} letra={String.fromCharCode(65 + i)} texto={alt} largo={largo}
                estado={escolha?.valor === alt ? escolha.estado : revelada && revelada === alt ? "gabarito" : escolha ? "apagada" : "livre"}
                onPress={() => onResponder(alt)} palette={palette} reduzido={reduzido} />
            ))}
          </View>
        ) : (
          <View style={s.livre}>
            <TextInput value={texto} onChangeText={onTexto} onSubmitEditing={() => onResponder(texto)} editable={!escolha} placeholder="Digite sua resposta" placeholderTextColor={palette.textMuted}
              style={[s.entrada, { color: palette.text, borderColor: escolha?.estado === "certa" ? COR_ACERTO : escolha?.estado === "errada" ? COR_ERRO : superficiesDaEtapa(palette).contorno, backgroundColor: superficiesDaEtapa(palette).peca }]} />
            <Pressable disabled={Boolean(escolha) || !texto.trim()} onPress={() => onResponder(texto)} accessibilityRole="button" accessibilityLabel="Enviar resposta"
              style={[s.enviar, texto.trim() && !escolha ? { backgroundColor: palette.accent } : { backgroundColor: superficiesDaEtapa(palette).peca, borderWidth: 1, borderColor: superficiesDaEtapa(palette).contorno }]}>
              <MaterialCommunityIcons name="send" size={18} color={texto.trim() && !escolha ? palette.background : superficiesDaEtapa(palette).textoApagado} />
            </Pressable>
          </View>
        )}

        {escolha && escolha.estado !== "enviando" ? (
          <Text accessibilityLiveRegion="assertive" style={[s.veredito, { color: escolha.estado === "certa" ? COR_ACERTO : COR_ERRO }]}>
            {escolha.estado === "certa" ? "Acertou! +1 para o seu lado" : revelada ? `Errou. A certa era: ${revelada}` : "Errou."}
          </Text>
        ) : null}
      </View>

      {/* O golpe do acerto: o "+1" sobe em direção ao placar do meu lado. */}
      {!reduzido ? (
        <Animated.Text pointerEvents="none" style={[s.maisUm, { color: COR_ACERTO, opacity: golpe.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: golpe.interpolate({ inputRange: [0, 1], outputRange: [0, -220] }) }, { translateX: golpe.interpolate({ inputRange: [0, 1], outputRange: [0, -90] }) }, { scale: golpe.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.4, 1.5, 0.8] }) }] }]}>
          +1
        </Animated.Text>
      ) : null}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.vinheta, { borderColor: COR_ERRO, opacity: flash }]} />
    </Animated.View>
  );
}

function Opcao({ letra, texto, largo, estado, onPress, palette, reduzido }: {
  letra: string; texto: string; largo: boolean; estado: "livre" | "enviando" | "certa" | "errada" | "gabarito" | "apagada"; onPress: () => void; palette: ProfileShellPalette; reduzido: boolean;
}) {
  const toque = useRef(new Animated.Value(1)).current;
  const pulso = usePulso(reduzido, estado === "enviando", 1.04, 600);
  useEffect(() => {
    if (estado === "certa") estalar(toque, reduzido, 1.08);
  }, [estado, reduzido, toque]);
  const cor = estado === "certa" || estado === "gabarito" ? COR_ACERTO : estado === "errada" ? COR_ERRO : estado === "enviando" ? superficiesDaEtapa(palette).contornoAtivo : superficiesDaEtapa(palette).contorno;
  const fundo = estado === "certa" || estado === "gabarito" ? pecaTingida(palette, COR_ACERTO) : estado === "errada" ? pecaTingida(palette, COR_ERRO) : estado === "enviando" ? superficiesDaEtapa(palette).pecaAtiva : superficiesDaEtapa(palette).peca;
  const icone = estado === "certa" || estado === "gabarito" ? "check-circle" : estado === "errada" ? "close-circle" : null;
  return (
    <Animated.View style={[largo ? s.opcaoLarga : null, { opacity: estado === "apagada" ? 0.6 : 1, transform: [{ scale: toque }, { scale: pulso.escala }] }]}>
      <Pressable disabled={estado !== "livre"} onPress={onPress}
        onPressIn={() => !reduzido && Animated.spring(toque, { toValue: 0.96, useNativeDriver: NATIVO }).start()}
        onPressOut={() => estado === "livre" && Animated.spring(toque, { toValue: 1, friction: 4, useNativeDriver: NATIVO }).start()}
        accessibilityRole="button" accessibilityLabel={`Alternativa ${letra}: ${texto}`}
        style={[s.opcao, { borderColor: cor, backgroundColor: fundo }]}>
        <LuzDaPeca palette={palette} raio={16} />
        <View style={[s.letra, { borderColor: cor, backgroundColor: estado === "livre" || estado === "apagada" ? "transparent" : cor }]}>
          <Text style={[s.letraTexto, { color: estado === "livre" || estado === "apagada" ? palette.textMuted : palette.background }]}>{letra}</Text>
        </View>
        <Text style={[s.opcaoTexto, { color: palette.text }]}>{texto}</Text>
        {icone ? <MaterialCommunityIcons name={icone} size={22} color={cor} /> : estado === "enviando" ? <ActivityIndicator size="small" color={palette.accent} /> : null}
      </Pressable>
    </Animated.View>
  );
}

// ── Espera ───────────────────────────────────────────────────────────────────────────────

function Espera({ desafio, resumo, meuId, lutadorDe, palette, reduzido }: { desafio: DesafioEmJogo; resumo: DesafioDaArena; meuId: string | null; lutadorDe: (p: { alunoId: string; nome: string }) => Lutador | null; palette: ProfileShellPalette; reduzido: boolean }) {
  const entrada = useEntrada(reduzido);
  const acertos = desafio.questoes.filter((q) => q.correta === true).length;
  const pulso = usePulso(reduzido, true, 1.15, 1400);
  return (
    <Animated.View style={[s.cartao, { borderColor: superficiesDaEtapa(palette).contorno }, entrada]}>
      <View style={s.esperaTopo}>
        <Animated.View style={{ transform: [{ scale: pulso.escala }] }}>
          <MaterialCommunityIcons name="account-clock" size={40} color={palette.accent} />
        </Animated.View>
        <Text style={[s.grande, { color: palette.text }]}>Você terminou!</Text>
        <Text style={[s.subtitulo, { color: palette.textMuted, textAlign: "center" }]}>
          Você acertou {acertos} de {desafio.questoes.length}. A partida fecha quando todos responderem e ninguém estiver com convite pendente.
        </Text>
      </View>
      <View style={s.esperaLista}>
        {ordemDaEspera(resumo, meuId).map((p) => (
          <View key={p.alunoId} style={[s.esperaLinha, { borderColor: superficiesDaEtapa(palette).contorno, backgroundColor: superficiesDaEtapa(palette).peca }]}>
            <LuzDaPeca palette={palette} raio={16} />
            <RostoNaArena lutador={lutadorDe(p)} tamanho={38} cor={p.equipe === (resumo.minhaEquipe ?? 1) ? palette.accent : corDoRival(palette.accent)} palette={palette} reduzido={reduzido} semNome />
            <View style={s.esperaTexto}>
              <Text style={[s.esperaNome, { color: palette.text }]}>{lutadorDe(p)?.nome ?? p.nome}</Text>
              <Text style={[s.subtitulo, { color: palette.textMuted }]}>{situacaoDoParticipante(p, resumo.questoes)}</Text>
            </View>
            <View style={s.miniPips}>
              {Array.from({ length: resumo.questoes }, (_, i) => (
                // A ordem das respostas de cada um o resumo não traz: os acertos vêm primeiro, os erros
                // depois. Basta para ler "quantos de quantos" de relance.
                <View key={i} style={[s.miniPip, { backgroundColor: i < p.acertos ? COR_ACERTO : i < p.respondidas ? COR_ERRO : superficiesDaEtapa(palette).recuo }]} />
              ))}
            </View>
          </View>
        ))}
      </View>
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={[s.secundario, { borderColor: palette.accent }]}>
        <Text style={[s.secundarioTexto, { color: palette.accent }]}>Voltar à Arena</Text>
      </Pressable>
    </Animated.View>
  );
}

// ── Resultado ────────────────────────────────────────────────────────────────────────────

/** Faíscas saindo do centro da faixa de vitória. */
function Explosao({ cor, reduzido }: { cor: string; reduzido: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!reduzido) Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start();
  }, [reduzido, v]);
  if (reduzido) return null;
  return (
    <View pointerEvents="none" style={s.explosao}>
      {Array.from({ length: 18 }, (_, i) => {
        const ang = (i / 18) * Math.PI * 2;
        const dist = 110 + (i % 3) * 35;
        return (
          <Animated.View key={i} style={[s.faisca, { backgroundColor: i % 3 ? cor : "#ffffff", opacity: v.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 0] }),
            transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(ang) * dist] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(ang) * dist] }) }, { rotate: `${(ang * 180) / Math.PI}deg` }] }]} />
        );
      })}
    </View>
  );
}

function ContadorDeElo({ elo, palette, reduzido }: { elo: MeuElo; palette: ProfileShellPalette; reduzido: boolean }) {
  const [valor, setValor] = useState(reduzido ? elo.ratingDepois : elo.ratingAntes);
  useEffect(() => {
    if (reduzido) {
      setValor(elo.ratingDepois);
      return;
    }
    const v = new Animated.Value(elo.ratingAntes);
    const id = v.addListener(({ value }) => setValor(Math.round(value)));
    Animated.timing(v, { toValue: elo.ratingDepois, duration: 1400, delay: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [elo, reduzido]);
  const sup = superficiesDaEtapa(palette);
  const cor = elo.delta > 0 ? COR_ACERTO : elo.delta < 0 ? COR_ERRO : palette.text;
  const sinal = elo.delta > 0 ? `+${elo.delta}` : elo.delta < 0 ? `−${Math.abs(elo.delta)}` : "±0";
  return (
    <View style={[s.elo, { backgroundColor: sup.peca, borderColor: sup.contorno }]} accessible accessibilityLabel={`Elo: ${sinal}, agora ${elo.ratingDepois}`}>
      <Text style={[s.eloRotulo, { color: palette.textMuted }]}>ELO</Text>
      <Text style={[s.eloValor, { color: palette.text }]}>{valor}</Text>
      <Text style={[s.eloDelta, { color: cor }]}>{sinal}</Text>
    </View>
  );
}

const FAIXA_DO_RESULTADO = {
  vitoria: { titulo: "Vitória!", icone: "crown", frase: "Seu lado acertou mais." },
  derrota: { titulo: "Derrota", icone: "shield-off-outline", frase: "Não foi desta vez. Revanche?" },
  empate: { titulo: "Empate", icone: "scale-balance", frase: "Os dois lados acertaram o mesmo." },
  sem_adversario: { titulo: "Sem adversário", icone: "account-off-outline", frase: "Ninguém do outro lado jogou. Não vale Elo." },
} as const;

function Resultado({ desafio, resumo, profile, palette, reduzido, classeId, meuId }: {
  desafio: DesafioEmJogo; resumo: DesafioDaArena; profile: ReturnType<typeof useDadosDaArena>["profile"]; palette: ProfileShellPalette; reduzido: boolean; classeId: number; meuId: string | null;
}) {
  const resultado = resultadoParaMim(resumo) ?? "empate";
  const faixa = FAIXA_DO_RESULTADO[resultado];
  const pedeRevanche = resultado === "derrota" || resultado === "empate";
  const cor = resultado === "vitoria" ? palette.accent : resultado === "derrota" ? corDoRival(palette.accent) : palette.textMuted;
  const banner = useRef(new Animated.Value(reduzido ? 1 : 0)).current;
  const heroi = useEntrada(reduzido, 250);
  const lista = useEntrada(reduzido, 700);
  const [verRespostas, setVerRespostas] = useState(false);
  const lados = ladosDoPlacar(resumo, meuId);
  useEffect(() => {
    vibrar(resultado === "vitoria" ? "acerto" : resultado === "derrota" ? "erro" : "impacto");
    if (!reduzido) Animated.spring(banner, { toValue: 1, friction: 5, tension: 70, useNativeDriver: NATIVO }).start();
  }, [resultado, reduzido, banner]);

  function revanche() {
    const adversario = resumo.participantes.find((p) => p.equipe !== (resumo.minhaEquipe ?? 1) && p.estado !== "recusado");
    router.replace({ pathname: "/arena", params: { classe: String(classeId), formato: resumo.formato, ...(resumo.formato === "solo" && adversario ? { adversario: adversario.alunoId } : {}) } });
  }

  return (
    <View style={s.resultado}>
      <Animated.View style={[s.resultadoFaixa, { opacity: banner, transform: [{ scale: banner.interpolate({ inputRange: [0, 1], outputRange: [2.2, 1] }) }] }]}>
        {resultado === "vitoria" ? <Explosao cor={palette.accent} reduzido={reduzido} /> : null}
        <MaterialCommunityIcons name={faixa.icone} size={46} color={cor} />
        <Text accessibilityRole="header" style={[s.resultadoTitulo, { color: cor, textShadowColor: cor }]}>{faixa.titulo}</Text>
        <Text style={[s.subtitulo, { color: palette.text }]}>{faixa.frase}</Text>
      </Animated.View>

      <Animated.View style={[s.heroi, heroi]}>
        <Image source={guardianFullImages[profile]} resizeMode="contain" style={[s.guardiao, { opacity: resultado === "derrota" ? 0.55 : 1 }]} accessibilityIgnoresInvertColors accessibilityLabel="Seu guardião" />
        {desafio.meuElo ? <ContadorDeElo elo={desafio.meuElo} palette={palette} reduzido={reduzido} /> : null}
      </Animated.View>

      <Animated.View style={[s.cartao, { borderColor: superficiesDaEtapa(palette).contorno }, lista]}>
        <View style={s.finalPlacar}>
          <View style={s.finalLado}>
            <Text numberOfLines={1} style={[s.esperaNome, { color: palette.text }]}>{lados.meu.nome}</Text>
            <Text style={[s.finalPontos, { color: palette.accent }]}>{lados.meu.acertos}</Text>
          </View>
          <Text style={[s.subtitulo, { color: palette.textMuted }]}>acertos</Text>
          <View style={s.finalLado}>
            <Text numberOfLines={1} style={[s.esperaNome, { color: palette.text }]}>{lados.rival.nome}</Text>
            <Text style={[s.finalPontos, { color: corDoRival(palette.accent) }]}>{lados.rival.acertos}</Text>
          </View>
        </View>

        <Pressable onPress={() => setVerRespostas((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: verRespostas }} style={s.verRespostas}>
          <Text style={[s.secundarioTexto, { color: palette.text }]}>Suas respostas</Text>
          <MaterialCommunityIcons name={verRespostas ? "chevron-up" : "chevron-down"} size={22} color={palette.textMuted} />
        </Pressable>
        {verRespostas ? desafio.questoes.filter((q) => q.minhaResposta !== null).map((q) => (
          <View key={q.questaoId} style={[s.revisada, { borderColor: superficiesDaEtapa(palette).contorno, backgroundColor: superficiesDaEtapa(palette).peca }]}>
            <MaterialCommunityIcons name={q.correta ? "check-circle-outline" : "close-circle-outline"} size={18} color={q.correta ? COR_ACERTO : COR_ERRO} />
            <View style={s.esperaTexto}>
              <Text style={[s.revisadaTexto, { color: palette.text }]}>{q.enunciado}</Text>
              <Text style={[s.subtitulo, { color: palette.textMuted }]}>Você: {q.minhaResposta}{!q.correta && q.respostaCorreta ? ` · certa: ${q.respostaCorreta}` : ""}</Text>
            </View>
          </View>
        )) : null}

        {/* Revanche é de quem perdeu ou empatou. Quem venceu, e quem ficou sem adversário, só volta
            à Arena: lá pode começar outra partida se quiser. */}
        <View style={s.acoes}>
          {pedeRevanche ? (
            <Pressable onPress={revanche} accessibilityRole="button" style={[s.principal, { backgroundColor: palette.accent, shadowColor: palette.accent }]}>
              <FundoDoBotao palette={palette} reduzido={reduzido} raio={14} />
              <MaterialCommunityIcons name="sword-cross" size={20} color={palette.background} />
              <Text style={[s.principalTexto, { color: palette.background }]}>Revanche</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={() => router.back()} accessibilityRole="button"
            style={pedeRevanche ? [s.secundario, { borderColor: palette.accent, flex: 1 }] : [s.principal, { backgroundColor: palette.accent, shadowColor: palette.accent }]}>
            {pedeRevanche ? null : <FundoDoBotao palette={palette} reduzido={reduzido} raio={14} />}
            <Text style={pedeRevanche ? [s.secundarioTexto, { color: palette.accent }] : [s.principalTexto, { color: palette.background }]}>Voltar à Arena</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, width: "100%", maxWidth: 820, alignSelf: "center" },
  base: { flex: 1, margin: 12 },
  topo: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12, borderBottomWidth: 1 },
  botaoTopo: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  topoTexto: { flex: 1 },
  titulo: { fontFamily: FontFamily.inikaBold, fontSize: 22 },
  subtitulo: { fontSize: 12.5, lineHeight: 18 },
  rolagem: { padding: 16, paddingBottom: 40, gap: 16 },
  carregando: { marginTop: 60 },
  aviso: { fontSize: 13, textAlign: "center" },
  placar: { marginHorizontal: 16, marginTop: 12, flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 20, padding: 12 },
  placarLado: { flex: 1, gap: 6 },
  placarLadoDireito: { alignItems: "stretch" },
  placarCabeca: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  placarRostos: { flexDirection: "row" },
  placarPontos: { fontFamily: FontFamily.inikaBold, fontSize: 26 },
  placarNome: { fontFamily: FontFamily.interMedium, fontSize: 13, fontWeight: "700" },
  faixa: { marginHorizontal: 16, marginTop: 10, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderRadius: 14, padding: 10 },
  faixaTexto: { flex: 1, fontSize: 13 },
  questao: { borderWidth: 1.5, borderRadius: 22, padding: 18, gap: 14 },
  questaoTopo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pips: { flexDirection: "row", gap: 5, alignItems: "center" },
  pip: { height: 10, borderRadius: 5 },
  questaoOrdem: { fontSize: 11, letterSpacing: 1.1, fontFamily: FontFamily.poppinsExtraBold },
  relogio: { flexDirection: "row", alignItems: "center", gap: 8 },
  relogioTrilho: { flex: 1, height: 8, borderRadius: 999, borderWidth: 1, overflow: "hidden" },
  relogioTexto: { fontFamily: FontFamily.poppinsExtraBold, fontSize: 12, minWidth: 32, textAlign: "right" },
  enunciado: { fontFamily: FontFamily.inikaBold, fontSize: 20, lineHeight: 28 },
  opcoes: { gap: 10 },
  opcoesLargas: { flexDirection: "row", flexWrap: "wrap" },
  opcaoLarga: { width: "48.8%" },
  opcao: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1.5, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 14, minHeight: 60 },
  letra: { width: 32, height: 32, borderRadius: 10, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  letraTexto: { fontFamily: FontFamily.poppinsExtraBold, fontSize: 14 },
  opcaoTexto: { flex: 1, fontSize: 16, lineHeight: 22 },
  livre: { flexDirection: "row", gap: 10, alignItems: "center" },
  entrada: { flex: 1, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  enviar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  veredito: { textAlign: "center", fontFamily: FontFamily.inikaBold, fontSize: 16 },
  maisUm: { position: "absolute", alignSelf: "center", top: "45%", fontFamily: FontFamily.inikaBold, fontSize: 44 },
  vinheta: { borderWidth: 4, borderRadius: 22 },
  cartao: { borderWidth: 1.5, borderRadius: 22, padding: 18, gap: 14 },
  esperaTopo: { alignItems: "center", gap: 8 },
  grande: { fontFamily: FontFamily.inikaBold, fontSize: 26 },
  esperaLista: { gap: 8 },
  esperaLinha: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderRadius: 16, padding: 10 },
  esperaTexto: { flex: 1, gap: 2 },
  esperaNome: { fontFamily: FontFamily.interMedium, fontSize: 14, fontWeight: "700" },
  miniPips: { flexDirection: "row", gap: 3 },
  miniPip: { width: 7, height: 7, borderRadius: 4 },
  secundario: { minHeight: 50, borderRadius: 14, borderWidth: 1.5, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  secundarioTexto: { fontFamily: FontFamily.interMedium, fontSize: 15, fontWeight: "800" },
  resultado: { gap: 16, alignItems: "stretch" },
  resultadoFaixa: { alignItems: "center", gap: 4, paddingTop: 6 },
  resultadoTitulo: { fontFamily: FontFamily.inikaBold, fontSize: 46, textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 } },
  explosao: { position: "absolute", top: 40, left: 0, right: 0, alignItems: "center" },
  faisca: { position: "absolute", width: 6, height: 14, borderRadius: 3 },
  heroi: { alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 12 },
  guardiao: { width: 150, height: 170 },
  elo: { alignItems: "center", borderWidth: 1, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 18 },
  eloRotulo: { fontSize: 11, letterSpacing: 1.6, fontFamily: FontFamily.poppinsExtraBold },
  eloValor: { fontFamily: FontFamily.inikaBold, fontSize: 38 },
  eloDelta: { fontFamily: FontFamily.poppinsExtraBold, fontSize: 18 },
  finalPlacar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  finalLado: { flex: 1, alignItems: "center", gap: 2 },
  finalPontos: { fontFamily: FontFamily.inikaBold, fontSize: 34 },
  verRespostas: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 6 },
  revisada: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderWidth: 1, borderRadius: 14, padding: 10 },
  revisadaTexto: { fontSize: 14 },
  acoes: { flexDirection: "row", gap: 10 },
  principal: { flex: 1, minHeight: 50, borderRadius: 14, shadowOpacity: 0.55, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 6, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  principalTexto: { fontFamily: FontFamily.inikaBold, fontSize: 17 },
});
