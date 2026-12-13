import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { GuildIcon } from "@/assets/social/guild-icons";
import { EMBLEMAS_DA_GUILDA, emblemaDaGuilda } from "@/services/social/emblemaDaGuilda";
import { FundoDoBotao, HaloDaEscolha, LuzDaPeca } from "@/components/etapas/efeitos";
import { superficiesDaEtapa } from "@/components/etapas/superficies";
import { PalcoDaArena } from "@/components/arena/pecas";
import { useDadosDaArena } from "@/components/arena/useDadosDaArena";
import { BrasaoDaGuilda } from "./BrasaoDaGuilda";
import { BotaoContinuar, LinhaDoResumo, OpcaoDaEtapa, TelaEmEtapas } from "@/components/etapas/TelaEmEtapas";
import { ETAPAS_DA_GUILDA, faltaNaEtapaDaGuilda, rotuloDoPerfil, type EtapaDaGuilda } from "@/services/social/etapasModel";
import { atualizarGuilda, criarGuilda } from "@/services/social/guildService";
import { mensagemDeErroDaGuilda } from "@/services/social/guildWindowModel";
import { avisarFalha } from "@/services/saude/medicao";
import { FontFamily } from "@/styles/GlobalStyle";
import { TODOS_OS_PERFIS } from "@/utils/brainHex";
import { getProfileShellPalette } from "@/utils/profileShellTheme";


const TITULO: Record<EtapaDaGuilda, string> = {
  nome: "Como a guilda se chama?",
  visual: "Escolha a cara da guilda",
  composicao: "Quem pode entrar?",
  confirmar: "Tudo certo?",
};

/**
 * Criar ou editar a guilda (`/guilda/editar`), em etapas: nome e descrição, a cara (emblema e
 * logo), a composição e a confirmação. O perfil da guilda de um perfil só se escolhe entre os 7,
 * com o mesmo valor que `alunos.perfil_ativo` guarda: era digitado, e um "Seeker" com maiúscula
 * nunca batia com o `seeker` que `guilda_convidar` compara.
 */
export function TelaDaGuilda({ classeDaRota, guildaId }: { classeDaRota: string | string[] | undefined; guildaId: string | undefined }) {
  const { classeId, meuId, profile, palette, reduzido, guildas, pronto, lutadorDe } = useDadosDaArena(classeDaRota);
  const editando = guildas.find((g) => g.id === guildaId && g.souCriador) ?? null;
  const [etapa, setEtapa] = useState<EtapaDaGuilda>("nome");
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [emblema, setEmblema] = useState(EMBLEMAS_DA_GUILDA[0].chave);
  const [logo, setLogo] = useState("");
  const [modo, setModo] = useState<"misto" | "perfil">("misto");
  const [perfil, setPerfil] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Editando: os campos começam com o que a guilda tem, uma vez só (a lista é relida no foco).
  const preenchido = useRef(false);
  useEffect(() => {
    if (!editando || preenchido.current) return;
    preenchido.current = true;
    setNome(editando.nome);
    setDescricao(editando.descricao ?? "");
    setEmblema(editando.emblema);
    setLogo(editando.logoUrl ?? "");
    setModo(editando.modoPerfil);
    setPerfil(editando.perfilAlvo ? editando.perfilAlvo.toLowerCase() : null);
  }, [editando]);

  const indice = ETAPAS_DA_GUILDA.indexOf(etapa);
  const falta = faltaNaEtapaDaGuilda(etapa, { nome, modo, perfil });
  const jogo = editando ? "Editar guilda" : "Nova guilda";

  function irPara(e: EtapaDaGuilda) {
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    setErro(null);
    setEtapa(e);
  }
  const voltar = () => (indice === 0 ? router.back() : irPara(ETAPAS_DA_GUILDA[indice - 1]));

  async function salvar() {
    if (enviando || classeId <= 0) return;
    setEnviando(true);
    setErro(null);
    const perfilAlvo = modo === "perfil" ? perfil ?? undefined : undefined;
    try {
      if (editando) await atualizarGuilda(editando.id, nome.trim(), descricao, emblema, logo.trim(), modo, perfilAlvo);
      else await criarGuilda(classeId, nome.trim(), descricao, emblema, logo.trim() || undefined, modo, perfilAlvo);
      if (Platform.OS !== "web") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error) {
      avisarFalha("guilda/salvar", "[Guilda] Falha ao salvar:", error);
      setErro(mensagemDeErroDaGuilda(error));
      setEnviando(false);
    }
  }

  if (guildaId && pronto && !editando) {
    return (
      <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
        <TelaEmEtapas etapa={0} total={1} jogo={jogo} titulo="Guilda não encontrada" ajuda="Só quem criou a guilda pode editá-la." onVoltar={() => router.back()} palette={palette} reduzido={reduzido}>
          <View />
        </TelaEmEtapas>
      </PalcoDaArena>
    );
  }

  const rodape = etapa === "confirmar" ? (
    <>
      {erro ? <Text accessibilityLiveRegion="assertive" style={[s.erro, { color: palette.text }]}>{erro}</Text> : null}
      <Pressable disabled={enviando} onPress={() => void salvar()} accessibilityRole="button" accessibilityLabel={editando ? "Salvar a guilda" : "Criar a guilda"} accessibilityState={{ busy: enviando }}
        style={[s.salvar, { backgroundColor: palette.accent }]}>
        <FundoDoBotao palette={palette} reduzido={reduzido} />
        {enviando ? <ActivityIndicator color={palette.background} /> : <Text style={[s.salvarTexto, { color: palette.background }]}>{editando ? "Salvar" : "Criar guilda"}</Text>}
      </Pressable>
    </>
  ) : <BotaoContinuar falta={falta} onPress={() => irPara(ETAPAS_DA_GUILDA[indice + 1])} palette={palette} />;

  return (
    <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
      <TelaEmEtapas etapa={indice} total={ETAPAS_DA_GUILDA.length} jogo={jogo} titulo={TITULO[etapa]}
        ajuda={etapa === "visual" ? "A logo é opcional: sem ela, aparece o emblema." : etapa === "confirmar" ? "Toque numa linha para mudar." : undefined}
        onVoltar={voltar} rodape={rodape} palette={palette} reduzido={reduzido}>
        {/* Prévia ao vivo: o nome, a composição e quem já está, mudando enquanto se escreve e escolhe. */}
        <BrasaoDaGuilda nome={nome.trim() || "Sua guilda"} emblema={emblema} chave={`${emblema}-${modo}-${perfil ?? ""}`}
          subtitulo={modo === "perfil" ? (perfil ? `Só ${rotuloDoPerfil(perfil)}` : "Um perfil: escolha qual") : "Mista: qualquer colega da turma"}
          integrantes={editando ? editando.membros.map((m) => lutadorDe(m.alunoId, m.nome)) : [lutadorDe(meuId)]}
          palette={palette} reduzido={reduzido} />
        {etapa === "nome" ? (
          <View style={s.campos}>
            <Text style={[s.rotulo, { color: palette.textMuted }]}>NOME</Text>
            <TextInput accessibilityLabel="Nome da guilda" value={nome} onChangeText={setNome} placeholder="Ex.: Corujas da Lógica" placeholderTextColor={palette.textMuted} maxLength={40}
              style={[s.campo, { color: palette.text, borderColor: superficiesDaEtapa(palette).contorno, backgroundColor: superficiesDaEtapa(palette).peca }]} />
            <Text style={[s.rotulo, { color: palette.textMuted }]}>DESCRIÇÃO (OPCIONAL)</Text>
            <TextInput accessibilityLabel="Descrição da guilda" value={descricao} onChangeText={setDescricao} placeholder="O que une a guilda" placeholderTextColor={palette.textMuted} maxLength={180} multiline
              style={[s.campo, s.multilinha, { color: palette.text, borderColor: superficiesDaEtapa(palette).contorno, backgroundColor: superficiesDaEtapa(palette).peca }]} />
            <Text style={[s.contador, { color: palette.textMuted }]}>{descricao.length}/180</Text>
          </View>
        ) : null}

        {etapa === "visual" ? (
          <View style={s.campos}>
            <Text style={[s.rotulo, { color: palette.textMuted }]}>EMBLEMA</Text>
            <View style={s.emblemas}>
              {EMBLEMAS_DA_GUILDA.map(({ chave: e, nome: nomeDoEmblema }) => (
                <Pressable key={e} onPress={() => setEmblema(e)} accessibilityRole="radio" accessibilityState={{ checked: emblema === e }} accessibilityLabel={`Emblema ${nomeDoEmblema}`}
                  style={[s.emblema, { borderColor: emblema === e ? superficiesDaEtapa(palette).contornoAtivo : superficiesDaEtapa(palette).contorno, borderWidth: emblema === e ? 2.5 : 1, backgroundColor: emblema === e ? superficiesDaEtapa(palette).pecaAtiva : superficiesDaEtapa(palette).peca }]}>
                  <HaloDaEscolha ativa={emblema === e} palette={palette} reduzido={reduzido} raio={16} />
                  <LuzDaPeca palette={palette} raio={16} />
                  <GuildIcon emblema={e} color={emblema === e ? palette.accent : palette.textMuted} size={30} />
                </Pressable>
              ))}
            </View>
            <Text style={[s.nomeDoEmblema, { color: palette.text }]}>{emblemaDaGuilda(emblema).nome}</Text>
            <Text style={[s.rotulo, { color: palette.textMuted }]}>LOGO (OPCIONAL)</Text>
            <TextInput accessibilityLabel="Endereço da logo" value={logo} onChangeText={setLogo} placeholder="https://..." placeholderTextColor={palette.textMuted} autoCapitalize="none" autoCorrect={false}
              style={[s.campo, { color: palette.text, borderColor: superficiesDaEtapa(palette).contorno, backgroundColor: superficiesDaEtapa(palette).peca }]} />
          </View>
        ) : null}

        {etapa === "composicao" ? (
          <>
            <OpcaoDaEtapa indice={0} icone="account-multiple" rotulo="Mista" texto="Qualquer colega da turma pode entrar." ativa={modo === "misto"} onPress={() => setModo("misto")} palette={palette} reduzido={reduzido} />
            <OpcaoDaEtapa indice={1} icone="account-filter-outline" rotulo="Um perfil" texto="Só entra quem tem o perfil ativo escolhido." ativa={modo === "perfil"} onPress={() => setModo("perfil")} palette={palette} reduzido={reduzido} />
            {modo === "perfil" ? (
              <View style={s.perfis}>
                {TODOS_OS_PERFIS.map((p) => {
                  const ativo = perfil === p;
                  const cor = getProfileShellPalette(p).accent;
                  return (
                    <Pressable key={p} onPress={() => setPerfil(p)} accessibilityRole="radio" accessibilityState={{ checked: ativo }} accessibilityLabel={rotuloDoPerfil(p)}
                      style={[s.perfil, { borderColor: ativo ? cor : superficiesDaEtapa(palette).contorno, borderWidth: ativo ? 2.5 : 1, backgroundColor: ativo ? superficiesDaEtapa(palette).pecaAtiva : superficiesDaEtapa(palette).peca }]}>
                      <HaloDaEscolha ativa={ativo} palette={palette} reduzido={reduzido} raio={14} />
                      <LuzDaPeca palette={palette} raio={14} />
                      <View style={[s.bolinha, { backgroundColor: cor }]} />
                      <Text style={[s.perfilNome, { color: palette.text }]}>{rotuloDoPerfil(p)}</Text>
                      {ativo ? <MaterialCommunityIcons name="check" size={16} color={cor} /> : null}
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </>
        ) : null}

        {etapa === "confirmar" ? (
          <View style={s.campos}>
            <LinhaDoResumo rotulo="NOME" valor={nome.trim()} onPress={() => irPara("nome")} palette={palette} />
            {descricao.trim() ? <LinhaDoResumo rotulo="DESCRIÇÃO" valor={descricao.trim()} onPress={() => irPara("nome")} palette={palette} /> : null}
            <LinhaDoResumo rotulo="EMBLEMA" valor={logo.trim() ? `${emblemaDaGuilda(emblema).nome}, com logo` : emblemaDaGuilda(emblema).nome} onPress={() => irPara("visual")} palette={palette} />
            <LinhaDoResumo rotulo="QUEM ENTRA" valor={modo === "misto" ? "Mista" : `Só ${rotuloDoPerfil(perfil)}`} onPress={() => irPara("composicao")} palette={palette} />
          </View>
        ) : null}
      </TelaEmEtapas>
    </PalcoDaArena>
  );
}

const s = StyleSheet.create({
  campos: { gap: 10 },
  rotulo: { fontSize: 11, letterSpacing: 1.1, fontFamily: FontFamily.poppinsExtraBold },
  campo: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontFamily: FontFamily.interMedium, fontSize: 16 },
  multilinha: { minHeight: 96, textAlignVertical: "top" },
  contador: { fontSize: 12, alignSelf: "flex-end" },
  emblemas: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  nomeDoEmblema: { fontFamily: FontFamily.interMedium, fontSize: 13, fontWeight: "700" },
  emblema: { width: 60, height: 60, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  perfis: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  perfil: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, minWidth: 140 },
  bolinha: { width: 14, height: 14, borderRadius: 7 },
  perfilNome: { flex: 1, fontFamily: FontFamily.interMedium, fontSize: 15, fontWeight: "700" },
  erro: { fontSize: 13, textAlign: "center" },
  salvar: { minHeight: 56, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  salvarTexto: { fontFamily: FontFamily.inikaBold, fontSize: 19 },
});
