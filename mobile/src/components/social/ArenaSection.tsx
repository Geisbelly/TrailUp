import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { EsqueletoBloco, EsqueletoGrupo, EsqueletoRepetir } from "@/components/carregamento/Esqueleto";
import { FramedProfileImage } from "@/components/FramedProfileImage";
import { normalizeBrainHexProfile } from "@/constants/brainHexProfiles";
import { FontFamily } from "@/styles/GlobalStyle";
import { getProfileShellPalette } from "@/utils/profileShellTheme";
import type { SocialPerson } from "@/services/social/socialModel";
import {
  mensagemDaArena,
  pendentes,
  resultadoParaMim,
  rotuloDoElo,
  situacaoNaArena,
  tituloDoDesafio,
  type DesafioDaArena,
  type FormatoDaArena,
  type ModoDaArena,
} from "@/services/social/arenaModel";
import { ordemDaEspera } from "@/services/social/partidaModel";
import { corDoRival } from "@/components/arena/cores";
import { carregarArena, responderConviteDaArena } from "@/services/social/guildService";
import { avisarFalha } from "@/services/saude/medicao";

type Props = {
  classeId: number;
  meuId: string | null;
  people: SocialPerson[];
  accent: string;
  profile?: string | null;
  /**
   * "Desafiar" no cartão do amigo (web em tela larga, #508): já abre o duelo 1x1 com ele
   * escolhido. `chave` muda a cada clique, para repetir o mesmo amigo.
   */
  dueloCom?: { alunoId: string; chave: number } | null;
  /** O "Entrar na arena" do cartão em destaque: abre o lobby. Muda a cada toque. */
  abrirLobby?: number;
  /** Sem o cartão de entrada quando o destaque da Arena, com o mesmo botão, já está logo acima. */
  semEntrada?: boolean;
};

const FORMATOS: { key: FormatoDaArena; label: string }[] = [
  { key: "solo", label: "Duelo 1x1" },
  { key: "dupla", label: "Dupla 2x2" },
  { key: "guilda", label: "Guilda x guilda" },
];
const MODOS: { key: ModoDaArena; label: string }[] = [
  { key: "precisao", label: "Precisão" },
  { key: "velocidade", label: "Velocidade" },
  { key: "todos", label: "Todos" },
];
const RESULTADO: Record<string, string> = {
  vitoria: "Vitória",
  derrota: "Derrota",
  empate: "Empate",
  sem_adversario: "Sem adversário (não vale Elo)",
};

/**
 * A arena (20261021_19): desafio ranqueado com adversário, que vale Elo. "Entrar na arena" leva
 * ao lobby, em tela própria (`/arena`: confronto, modo, adversário escolhido ou sorteado,
 * começar); aqui ficam as partidas e o aceite ou recusa do convite. Jogar, esperar e ver o
 * resultado é na tela da partida (`/arena/<id>`). Ao voltar de lá, a lista é lida de novo.
 */
export function ArenaSection({ classeId, meuId, people, accent, profile, dueloCom, abrirLobby, semEntrada = false }: Props) {
  const palette = getProfileShellPalette(profile);
  const [lista, setLista] = useState<DesafioDaArena[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const rosto = (alunoId: string) => people.find((p) => p.alunoId === alunoId) ?? null;
  const irAoLobby = useCallback(
    (params: Record<string, string> = {}) => router.push({ pathname: "/arena", params: { classe: String(classeId), ...params } }),
    [classeId],
  );
  const abrirPartida = (id: string) => router.push({ pathname: "/arena/[id]", params: { id, classe: String(classeId) } });
  const recarregar = useCallback(async () => {
    if (classeId <= 0) return;
    setCarregando(true);
    try {
      setLista(await carregarArena(classeId));
    } catch (error) {
      avisarFalha("arena/listar", "[Arena] Falha ao listar:", error);
      setAviso(mensagemDaArena(error));
    } finally {
      setCarregando(false);
    }
  }, [classeId]);

  // Ao montar e a cada volta da tela da partida ou do lobby: lá a partida andou.
  useFocusEffect(
    useCallback(() => {
      void recarregar();
    }, [recarregar]),
  );

  // Os dois pedidos de fora abrem o lobby uma vez por pedido. O valor do primeiro render não conta:
  // ao remontar a seção (trocar de aba no celular), o pedido antigo não pode abrir o lobby de novo.
  const dueloVisto = useRef(dueloCom?.chave ?? null);
  useEffect(() => {
    if (!dueloCom || dueloCom.chave === dueloVisto.current) return;
    dueloVisto.current = dueloCom.chave;
    setAviso(null);
    irAoLobby({ formato: "solo", adversario: dueloCom.alunoId });
  }, [dueloCom, irAoLobby]);

  const lobbyVisto = useRef(abrirLobby ?? 0);
  useEffect(() => {
    if (!abrirLobby || abrirLobby === lobbyVisto.current) return;
    lobbyVisto.current = abrirLobby;
    setAviso(null);
    irAoLobby();
  }, [abrirLobby, irAoLobby]);

  async function convite(d: DesafioDaArena, aceitar: boolean) {
    setOcupado(d.id);
    setAviso(null);
    try {
      const r = (await responderConviteDaArena(d.id, aceitar)) as { encerrou?: boolean };
      // Recusa fecha na hora quando não sobra adversário (sem Elo para ninguém).
      if (!aceitar) setAviso(r.encerrou ? "Desafio recusado e encerrado." : "Desafio recusado.");
      await recarregar();
      if (aceitar) abrirPartida(d.id);
    } catch (error) {
      avisarFalha("arena/convite", "[Arena] Falha ao responder o convite:", error);
      setAviso(mensagemDaArena(error));
    } finally {
      setOcupado(null);
    }
  }

  const chip = (ativo: boolean, label: string, onPress: () => void, key: string) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
      onPress={onPress}
      style={[s.chip, { borderColor: ativo ? accent : palette.border, backgroundColor: ativo ? accent : "transparent" }]}
    >
      <Text style={[s.chipTexto, { color: ativo ? palette.background : palette.text }]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={s.raiz}>
      {semEntrada ? null : <Pressable onPress={() => { setAviso(null); irAoLobby(); }} accessibilityRole="button" accessibilityLabel="Entrar na arena. Vale Elo."
        style={[s.caixa, s.entrar, { backgroundColor: palette.surface, borderColor: accent }]}>
        <View style={[s.entrarIcone, { backgroundColor: accent }]}>
          <MaterialCommunityIcons name="sword-cross" size={24} color={palette.background} />
        </View>
        <View style={s.entrarTexto}>
          <Text style={[s.titulo, { color: palette.text }]}>Entrar na arena</Text>
          <Text style={[s.rotulo, { color: palette.textMuted }]}>Escolha o modo e o adversário, ou sorteie um.</Text>
        </View>
        <Text style={[s.selo, { color: accent, borderColor: accent }]}>Vale Elo</Text>
      </Pressable>}

      {aviso ? <Text style={[s.aviso, { color: palette.text }]}>{aviso}</Text> : null}

      {carregando && !lista.length ? (
        <EsqueletoGrupo rotulo="Carregando suas partidas" superficie={palette.surface}>
          <EsqueletoRepetir quantos={2} espaco={12}>
            {(i) => (
              <View style={[s.caixa, s.caixaEsqueleto, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <EsqueletoBloco largura={i === 0 ? "58%" : "46%"} altura={16} />
                <EsqueletoBloco largura="40%" altura={11} />
              </View>
            )}
          </EsqueletoRepetir>
        </EsqueletoGrupo>
      ) : !lista.length ? (
        <Text style={[s.dica, { color: palette.textMuted }]}>Nenhuma partida ainda. Desafie um colega!</Text>
      ) : (
        lista.map((d) => {
          const situacao = situacaoNaArena(d);
          const resultado = resultadoParaMim(d);
          const esperando = pendentes(d);
          const corDoResultado = resultado === "vitoria" ? "#62db9b" : resultado === "derrota" ? "#ff9c9c" : palette.border;
          const destaque = situacao === "convite" || situacao === "jogar";
          return (
            // O cartão é uma View, e só a parte de cima abre a partida: os botões de aceitar, recusar e
            // jogar não podem ficar dentro de outro botão. Na web isso vira <button> dentro de <button>,
            // e com o de fora desligado (convite) o clique de Aceitar não chegava a lugar nenhum.
            <View key={d.id}
              style={[s.caixa, s.partida, { backgroundColor: palette.surface, borderColor: destaque ? accent : palette.border, borderLeftColor: situacao === "encerrado" ? corDoResultado : destaque ? accent : palette.border }]}>
              <Pressable disabled={situacao === "fora" || situacao === "convite"} onPress={() => abrirPartida(d.id)} accessibilityRole="button"
                accessibilityLabel={`${tituloDoDesafio(d, meuId)}. ${situacao === "encerrado" ? "Ver o resultado" : situacao === "jogar" ? "Jogar" : situacao === "aguardando" ? "Ver a partida" : ""}`}
                style={s.partidaCabeca}>
              <View style={s.partidaTopo}>
                <View style={s.rostos}>
                  {ordemDaEspera(d, meuId).slice(0, 4).map((p, i) => {
                    const pessoa = rosto(p.alunoId);
                    return (
                      <View key={p.alunoId} style={[s.rosto, { marginLeft: i ? -8 : 0, borderColor: p.equipe === (d.minhaEquipe ?? 1) ? accent : corDoRival(accent) }]}>
                        <FramedProfileImage profile={normalizeBrainHexProfile(p.alunoId === meuId ? profile : pessoa?.perfilAtivo)} source={pessoa?.fotoUrl ? { uri: pessoa.fotoUrl } : undefined} size={26} />
                      </View>
                    );
                  })}
                </View>
                <MaterialCommunityIcons name="chevron-right" size={20} color={situacao === "fora" || situacao === "convite" ? "transparent" : palette.textMuted} />
              </View>
              <Text style={[s.titulo, { color: palette.text }]}>{tituloDoDesafio(d, meuId)}</Text>
              <Text style={[s.rotulo, { color: palette.textMuted }]}>
                {FORMATOS.find((f) => f.key === d.formato)?.label ?? d.formato} · {MODOS.find((m) => m.key === d.modo)?.label ?? d.modo} · {d.minhasRespostas}/{d.questoes}
              </Text>
              </Pressable>
              {situacao === "convite" ? (
                <View style={s.linha}>
                  {chip(false, ocupado === d.id ? "..." : "Aceitar", () => void convite(d, true), "aceitar")}
                  {chip(false, "Recusar", () => void convite(d, false), "recusar")}
                </View>
              ) : situacao === "jogar" ? (
                <View style={s.linha}>{chip(true, "Jogar", () => abrirPartida(d.id), "jogar")}</View>
              ) : situacao === "aguardando" ? (
                <Text style={[s.dica, { color: palette.textMuted }]}>
                  {esperando.length
                    ? `Aguardando ${esperando.map((p) => p.nome).join(", ")} aceitar.`
                    : "Você terminou. Aguardando os outros responderem."}
                </Text>
              ) : situacao === "encerrado" ? (
                <Text style={[s.resultado, { color: resultado === "vitoria" ? "#62db9b" : resultado === "derrota" ? "#ff9c9c" : palette.text }]}>
                  {resultado ? RESULTADO[resultado] : "Encerrado"}
                  {d.meuElo ? ` · ${rotuloDoElo(d.meuElo)} (${d.meuElo.ratingDepois})` : ""}
                </Text>
              ) : (
                <Text style={[s.dica, { color: palette.textMuted }]}>Você recusou este desafio.</Text>
              )}
            </View>
          );
        })
      )}

    </View>
  );
}

const s = StyleSheet.create({
  raiz: { gap: 12 },
  caixa: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  caixaEsqueleto: { gap: 10 },
  entrar: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1.5, minHeight: 72 },
  entrarIcone: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  entrarTexto: { flex: 1, gap: 2 },
  titulo: { fontFamily: FontFamily.inikaBold, fontSize: 16, flexShrink: 1 },
  selo: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, fontSize: 11 },
  rotulo: { fontSize: 12 },
  linha: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  chipTexto: { fontSize: 13 },
  dica: { fontSize: 12 },
  aviso: { fontSize: 13, textAlign: "center" },
  resultado: { fontFamily: FontFamily.inikaBold, fontSize: 14 },
  partida: { borderLeftWidth: 4 },
  partidaCabeca: { gap: 8 },
  partidaTopo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rostos: { flexDirection: "row" },
  rosto: { borderWidth: 1.5, borderRadius: 999, padding: 1 },
});
