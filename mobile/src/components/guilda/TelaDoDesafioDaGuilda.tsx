import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { FundoDoBotao, HaloDaEscolha, LuzDaPeca } from "@/components/etapas/efeitos";
import { superficiesDaEtapa } from "@/components/etapas/superficies";
import { PalcoDaArena, RostoNaArena } from "@/components/arena/pecas";
import { useDadosDaArena } from "@/components/arena/useDadosDaArena";
import { BrasaoDaGuilda } from "./BrasaoDaGuilda";
import { BotaoContinuar, CampoDeBusca, LinhaDoResumo, OpcaoDaEtapa, TelaEmEtapas } from "@/components/etapas/TelaEmEtapas";
import { carregarEventosDaTurma } from "@/services/eventos/eventosDaTurma";
import {
  consequenciasDisponiveis,
  etapasDoDesafioDaGuilda,
  filtrarPorBusca,
  mensagemDoDesafioDaGuilda,
  type EtapaDoDesafio,
} from "@/services/social/etapasModel";
import { criarDesafioGuilda } from "@/services/social/guildService";
import { avisarFalha } from "@/services/saude/medicao";
import { FontFamily } from "@/styles/GlobalStyle";
import { CONSEQUENCIAS, DIFICULDADES, FORMATOS, REGRAS, type Consequencia, type Dificuldade, type Formato, type Regra } from "@/utils/eixosDoDesafio";

type Icone = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const ICONE_DO_FORMATO: Record<Formato, Icone> = { solo: "account", dupla: "account-multiple", guilda: "shield-half-full", turma: "school-outline" };
const ICONE_DA_REGRA: Record<Regra, Icone> = { todos: "account-multiple-check", velocidade: "flash", precisao: "bullseye-arrow" };
const ICONE_DA_DIFICULDADE: Record<Dificuldade, Icone> = { normal: "speedometer-medium", dificil: "speedometer" };
const ICONE_DA_CONSEQUENCIA: Record<Consequencia, Icone> = { treino: "dumbbell", ranqueada: "podium", evento: "calendar-star" };

const TITULO: Record<EtapaDoDesafio, string> = {
  quem: "Quem joga?",
  pontuacao: "Como se pontua?",
  dificuldade: "Qual a dificuldade?",
  consequencia: "O que vale?",
  parceiro: "Escolha o parceiro",
  confirmar: "Tudo pronto?",
};

/** O desafio da guilda cria 3 questões, como no chat antes; `guilda_desafio_criar` não recebe tópico. */
const QUANTIDADE = 3;

/**
 * O desafio da guilda em etapas (`/guilda/desafio`), fora do chat: quem joga, pontuação,
 * dificuldade, consequência, o parceiro (só na dupla) e a confirmação. Sai o mesmo
 * `guilda_desafio_criar` de antes, e o cartão do desafio aparece no chat da guilda.
 */
export function TelaDoDesafioDaGuilda({ classeDaRota, guildaId }: { classeDaRota: string | string[] | undefined; guildaId: string | undefined }) {
  const { classeId, meuId, profile, palette, reduzido, guildas, pronto, lutadorDe } = useDadosDaArena(classeDaRota);
  const guilda = guildas.find((g) => g.id === guildaId) ?? null;
  const [temEvento, setTemEvento] = useState(false);
  const [formato, setFormato] = useState<Formato>("guilda");
  const [regra, setRegra] = useState<Regra>("todos");
  const [dificuldade, setDificuldade] = useState<Dificuldade>("normal");
  const [consequencia, setConsequencia] = useState<Consequencia>("ranqueada");
  const [aliado, setAliado] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [etapa, setEtapa] = useState<EtapaDoDesafio>("quem");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  // "Evento" só conta com um evento aberto na turma. Leitura que falha esconde a opção.
  useEffect(() => {
    if (classeId <= 0) return;
    let vivo = true;
    void carregarEventosDaTurma(classeId)
      .then((eventos) => vivo && setTemEvento(eventos.some((e) => e.status === "aberto")))
      .catch(() => vivo && setTemEvento(false));
    return () => {
      vivo = false;
    };
  }, [classeId]);
  useEffect(() => {
    if (!temEvento && consequencia === "evento") setConsequencia("ranqueada");
  }, [temEvento, consequencia]);

  const etapas = etapasDoDesafioDaGuilda(formato);
  const indice = Math.max(0, etapas.indexOf(etapa));
  // Sem o próprio aluno: `guilda_desafio_criar` recusa `p_aliado = auth.uid()`.
  const parceiros = useMemo(() => (guilda?.membros ?? []).filter((m) => m.alunoId !== meuId), [guilda, meuId]);
  const achados = filtrarPorBusca(parceiros, busca, (m) => [m.nome]);
  const consequencias = consequenciasDisponiveis(CONSEQUENCIAS, temEvento);

  function irPara(e: EtapaDoDesafio) {
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    setBusca("");
    setErro(null);
    setEtapa(e);
  }
  const voltar = () => (indice === 0 || enviado ? router.back() : irPara(etapas[indice - 1]));

  async function criar() {
    if (!guilda || enviando) return;
    setEnviando(true);
    setErro(null);
    try {
      await criarDesafioGuilda(guilda.id, regra, QUANTIDADE, dificuldade, consequencia, formato, aliado);
      if (Platform.OS !== "web") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setEnviado(true);
    } catch (error) {
      avisarFalha("guilda/desafio", "[Guilda] Falha ao criar o desafio:", error);
      setErro(mensagemDoDesafioDaGuilda(error));
    } finally {
      setEnviando(false);
    }
  }

  const rotulo = <T extends { chave: string; rotulo: string }>(lista: readonly T[], chave: string) => lista.find((x) => x.chave === chave)?.rotulo ?? chave;
  // O palco do desafio: quem joga, conforme o formato escolhido. Muda na hora em que se escolhe.
  const brasao = guilda ? (
    <BrasaoDaGuilda nome={guilda.nome} emblema={guilda.emblema} subtitulo={`${rotulo(FORMATOS, formato)} · ${rotulo(DIFICULDADES, dificuldade)}`}
      icone={formato === "turma" ? "school-outline" : undefined}
      integrantes={formato === "solo" ? [lutadorDe(meuId)] : formato === "dupla" ? [lutadorDe(meuId), lutadorDe(aliado)] : formato === "guilda" ? guilda.membros.map((m) => lutadorDe(m.alunoId, m.nome)) : []}
      destaque={aliado ? [aliado] : []} chave={`${formato}-${aliado ?? ""}`} palette={palette} reduzido={reduzido} />
  ) : null;
  const falta = etapa === "parceiro" && !aliado ? (parceiros.length ? "Escolha o parceiro." : "Convide alguém para a guilda antes de jogar em dupla.") : null;

  if (pronto && !guilda) {
    return (
      <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
        <TelaEmEtapas etapa={0} total={1} jogo="Desafio da guilda" titulo="Guilda não encontrada" ajuda="Você não está mais nesta guilda, ou ela foi encerrada." onVoltar={() => router.back()} palette={palette} reduzido={reduzido}>
          <View />
        </TelaEmEtapas>
      </PalcoDaArena>
    );
  }

  if (enviado) {
    return (
      <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
        <TelaEmEtapas etapa={0} total={1} jogo={guilda ? `Desafio · ${guilda.nome}` : "Desafio da guilda"} titulo="Desafio enviado" ajuda={`O desafio está no chat de ${guilda?.nome ?? "sua guilda"}. Quem joga abre por lá.`} onVoltar={() => router.back()}
          rodape={<BotaoContinuar falta={null} rotulo="Voltar ao Social" onPress={() => router.back()} palette={palette} />} palette={palette} reduzido={reduzido}>
          {brasao}
          <View style={[s.feito, { borderColor: superficiesDaEtapa(palette).contornoAtivo, backgroundColor: superficiesDaEtapa(palette).peca }]}>
            <MaterialCommunityIcons name="sword-cross" size={40} color={palette.accent} />
            <Text style={[s.feitoTexto, { color: palette.text }]}>{rotulo(FORMATOS, formato)} · {rotulo(REGRAS, regra)} · {rotulo(DIFICULDADES, dificuldade)} · {rotulo(CONSEQUENCIAS, consequencia)}</Text>
          </View>
        </TelaEmEtapas>
      </PalcoDaArena>
    );
  }

  const rodape = etapa === "confirmar" ? (
    <>
      {erro ? <Text accessibilityLiveRegion="assertive" style={[s.erro, { color: palette.text }]}>{erro}</Text> : null}
      <Pressable disabled={enviando || !guilda} onPress={() => void criar()} accessibilityRole="button" accessibilityLabel="Criar o desafio" accessibilityState={{ busy: enviando }}
        style={[s.criar, { backgroundColor: palette.accent }]}>
        <FundoDoBotao palette={palette} reduzido={reduzido} />
        {enviando ? <ActivityIndicator color={palette.background} /> : (
          <>
            <MaterialCommunityIcons name="sword-cross" size={22} color={palette.background} />
            <Text style={[s.criarTexto, { color: palette.background }]}>Criar desafio</Text>
          </>
        )}
      </Pressable>
    </>
  ) : <BotaoContinuar falta={falta} onPress={() => irPara(etapas[Math.min(indice + 1, etapas.length - 1)])} palette={palette} />;

  return (
    <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
      <TelaEmEtapas
        etapa={indice}
        total={etapas.length}
        jogo={guilda ? `Desafio · ${guilda.nome}` : "Desafio da guilda"}
        titulo={TITULO[etapa]}
        ajuda={etapa === "quem" ? `${QUANTIDADE} questões liberadas para a guilda.` : etapa === "confirmar" ? "Toque numa linha para mudar." : undefined}
        onVoltar={voltar}
        rodape={rodape}
        palette={palette}
        reduzido={reduzido}
      >
        {!pronto ? <ActivityIndicator color={palette.accent} /> : null}
        {brasao}

        {etapa === "quem" ? FORMATOS.map((f, i) => (
          <OpcaoDaEtapa key={f.chave} indice={i} icone={ICONE_DO_FORMATO[f.chave]} rotulo={f.rotulo} texto={f.ajuda} ativa={formato === f.chave}
            onPress={() => { setFormato(f.chave); if (f.chave !== "dupla") setAliado(null); }} palette={palette} reduzido={reduzido} />
        )) : null}

        {etapa === "pontuacao" ? REGRAS.map((r, i) => (
          <OpcaoDaEtapa key={r.chave} indice={i} icone={ICONE_DA_REGRA[r.chave]} rotulo={r.rotulo} texto={r.ajuda} ativa={regra === r.chave} onPress={() => setRegra(r.chave)} palette={palette} reduzido={reduzido} />
        )) : null}

        {etapa === "dificuldade" ? DIFICULDADES.map((d, i) => (
          <OpcaoDaEtapa key={d.chave} indice={i} icone={ICONE_DA_DIFICULDADE[d.chave]} rotulo={d.rotulo} texto={d.ajuda} ativa={dificuldade === d.chave} onPress={() => setDificuldade(d.chave)} palette={palette} reduzido={reduzido} />
        )) : null}

        {etapa === "consequencia" ? (
          <>
            {consequencias.map((c, i) => (
              <OpcaoDaEtapa key={c.chave} indice={i} icone={ICONE_DA_CONSEQUENCIA[c.chave]} rotulo={c.rotulo} texto={c.ajuda} ativa={consequencia === c.chave} onPress={() => setConsequencia(c.chave)} palette={palette} reduzido={reduzido} />
            ))}
            {!temEvento ? <Text style={[s.dica, { color: palette.textMuted }]}>Evento aparece quando a turma tem um evento aberto.</Text> : null}
          </>
        ) : null}

        {etapa === "parceiro" ? (
          <>
            <CampoDeBusca valor={busca} onMudar={setBusca} rotulo="Buscar membro pelo nome" achados={achados.length} total={parceiros.length} palette={palette} />
            <View style={s.grade}>
              {achados.map((m) => {
                const ativo = aliado === m.alunoId;
                const lutador = lutadorDe(m.alunoId, m.nome);
                return (
                  <Pressable key={m.alunoId} onPress={() => setAliado(ativo ? null : m.alunoId)} accessibilityRole="radio" accessibilityState={{ checked: ativo }} accessibilityLabel={m.nome}
                    style={[s.membro, { borderColor: ativo ? superficiesDaEtapa(palette).contornoAtivo : superficiesDaEtapa(palette).contorno, borderWidth: ativo ? 2.5 : 1, backgroundColor: ativo ? superficiesDaEtapa(palette).pecaAtiva : superficiesDaEtapa(palette).peca }]}>
                    <HaloDaEscolha ativa={ativo} palette={palette} reduzido={reduzido} raio={18} />
                    <LuzDaPeca palette={palette} raio={18} />
                    <RostoNaArena lutador={lutador} tamanho={52} cor={ativo ? palette.accent : superficiesDaEtapa(palette).contorno} palette={palette} reduzido={reduzido} />
                  </Pressable>
                );
              })}
              {!parceiros.length ? <Text style={[s.dica, { color: palette.textMuted }]}>Convide alguém para a guilda antes de jogar em dupla.</Text> : null}
            </View>
          </>
        ) : null}

        {etapa === "confirmar" ? (
          <View style={s.resumo}>
            <LinhaDoResumo rotulo="QUEM JOGA" valor={rotulo(FORMATOS, formato)} onPress={() => irPara("quem")} palette={palette} />
            {formato === "dupla" ? <LinhaDoResumo rotulo="PARCEIRO" valor={lutadorDe(aliado)?.nome ?? "—"} onPress={() => irPara("parceiro")} palette={palette} /> : null}
            <LinhaDoResumo rotulo="PONTUAÇÃO" valor={rotulo(REGRAS, regra)} onPress={() => irPara("pontuacao")} palette={palette} />
            <LinhaDoResumo rotulo="DIFICULDADE" valor={rotulo(DIFICULDADES, dificuldade)} onPress={() => irPara("dificuldade")} palette={palette} />
            <LinhaDoResumo rotulo="VALE" valor={rotulo(CONSEQUENCIAS, consequencia)} onPress={() => irPara("consequencia")} palette={palette} />
            <LinhaDoResumo rotulo="QUESTÕES" valor={`${QUANTIDADE} questões liberadas para a guilda`} palette={palette} />
          </View>
        ) : null}
      </TelaEmEtapas>
    </PalcoDaArena>
  );
}

const s = StyleSheet.create({
  dica: { fontSize: 12, lineHeight: 17 },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  membro: { width: 100, alignItems: "center", borderRadius: 18, paddingVertical: 12, paddingHorizontal: 4 },
  resumo: { gap: 10 },
  erro: { fontSize: 13, textAlign: "center" },
  criar: { minHeight: 56, borderRadius: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  criarTexto: { fontFamily: FontFamily.inikaBold, fontSize: 19 },
  feito: { alignItems: "center", gap: 12, borderWidth: 2, borderRadius: 20, padding: 22 },
  feitoTexto: { fontFamily: FontFamily.interMedium, fontSize: 15, textAlign: "center" },
});
