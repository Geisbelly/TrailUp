import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { FundoDoBotao, HaloDaEscolha, LuzDaPeca } from "@/components/etapas/efeitos";
import { superficiesDaEtapa } from "@/components/etapas/superficies";
import { BrasaoDaGuilda } from "./BrasaoDaGuilda";
import { PalcoDaArena, RostoNaArena } from "@/components/arena/pecas";
import { useDadosDaArena } from "@/components/arena/useDadosDaArena";
import { CampoDeBusca, TelaEmEtapas } from "@/components/etapas/TelaEmEtapas";
import { convidarVarios, filtrarPorBusca, ordenarPessoas, rotuloDoPerfil } from "@/services/social/etapasModel";
import { convidarParaGuilda } from "@/services/social/guildService";
import { mensagemDeErroDaGuilda } from "@/services/social/guildWindowModel";
import { FontFamily } from "@/styles/GlobalStyle";

/**
 * Convidar colegas para a guilda (`/guilda/convidar`): uma página com busca, onde se marcam várias
 * pessoas de uma vez. Só aparece quem pode receber o convite (fora da guilda, sem convite pendente,
 * sem bloqueio e, na guilda de um perfil, com esse perfil ativo), a mesma conta que a lista antiga
 * fazia. Cada convite é um `guilda_convidar`; quem falhar é dito, sem desfazer os outros.
 */
export function TelaDeConvidar({ classeDaRota, guildaId }: { classeDaRota: string | string[] | undefined; guildaId: string | undefined }) {
  const { profile, palette, reduzido, pessoas, guildas, pronto, lutadorDe, recarregarGente } = useDadosDaArena(classeDaRota);
  const guilda = guildas.find((g) => g.id === guildaId && g.souMembro) ?? null;
  const [busca, setBusca] = useState("");
  const [marcados, setMarcados] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<{ ok: number; falhas: string[] } | null>(null);

  const candidatos = useMemo(() => {
    if (!guilda) return [];
    const membros = new Set(guilda.membros.map((m) => m.alunoId));
    const convidados = new Set(guilda.convitesEnviados.map((c) => c.convidadoId));
    return ordenarPessoas(pessoas.filter((p) => !membros.has(p.alunoId) && !convidados.has(p.alunoId) && p.status !== "blocked"
      && (guilda.modoPerfil === "misto" || p.perfilAtivo === guilda.perfilAlvo)));
  }, [guilda, pessoas]);
  const achados = filtrarPorBusca(candidatos, busca, (p) => [p.nome, p.apelido]);
  const vagas = guilda ? Math.max(0, guilda.limiteMembros - guilda.membrosAtivos) : 0;

  const alternar = (id: string) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  async function convidar() {
    if (!guilda || !marcados.length || enviando) return;
    setEnviando(true);
    const r = await convidarVarios(marcados, (id) => convidarParaGuilda(guilda.id, id));
    const nome = (id: string) => pessoas.find((p) => p.alunoId === id)?.apelido || pessoas.find((p) => p.alunoId === id)?.nome || "Colega";
    setResultado({ ok: r.ok.length, falhas: r.falhas.map((f) => `${nome(f.alunoId)}: ${mensagemDeErroDaGuilda(f.erro)}`) });
    setMarcados(r.falhas.map((f) => f.alunoId));
    setEnviando(false);
    await recarregarGente();
  }

  const rodape = (
    <>
      {resultado ? (
        <View accessibilityLiveRegion="polite" style={s.resultado}>
          {resultado.ok ? <Text style={[s.ok, { color: palette.text }]}>{resultado.ok === 1 ? "1 convite enviado." : `${resultado.ok} convites enviados.`}</Text> : null}
          {resultado.falhas.map((f) => <Text key={f} style={[s.falha, { color: palette.textMuted }]}>{f}</Text>)}
        </View>
      ) : null}
      {resultado && !marcados.length ? (
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={[s.botao, { backgroundColor: palette.accent }]}>
        <FundoDoBotao palette={palette} reduzido={reduzido} />
          <Text style={[s.botaoTexto, { color: palette.background }]}>Voltar ao Social</Text>
        </Pressable>
      ) : (
        <Pressable disabled={!marcados.length || enviando} onPress={() => void convidar()} accessibilityRole="button" accessibilityState={{ disabled: !marcados.length, busy: enviando }}
          accessibilityLabel={marcados.length ? `Convidar ${marcados.length} ${marcados.length === 1 ? "colega" : "colegas"}` : "Marque quem convidar"}
          style={[s.botao, marcados.length ? { backgroundColor: palette.accent } : { backgroundColor: superficiesDaEtapa(palette).peca, borderWidth: 1, borderColor: superficiesDaEtapa(palette).contorno }]}>
          {marcados.length ? <FundoDoBotao palette={palette} reduzido={reduzido} /> : null}
          {enviando ? <ActivityIndicator color={palette.background} /> : (
            <>
              <MaterialCommunityIcons name="account-plus-outline" size={20} color={marcados.length ? palette.background : superficiesDaEtapa(palette).textoApagado} />
              <Text style={[s.botaoTexto, { color: marcados.length ? palette.background : superficiesDaEtapa(palette).textoApagado }]}>
                {marcados.length ? `Convidar ${marcados.length} ${marcados.length === 1 ? "colega" : "colegas"}` : "Marque quem convidar"}
              </Text>
            </>
          )}
        </Pressable>
      )}
    </>
  );

  return (
    <PalcoDaArena profile={profile} palette={palette} reduzido={reduzido}>
      <TelaEmEtapas etapa={0} total={1} jogo={guilda ? guilda.nome : "Guilda"} titulo="Convidar colegas"
        ajuda={guilda ? `${vagas === 1 ? "Resta 1 vaga" : `Restam ${vagas} vagas`}${guilda.modoPerfil === "perfil" ? `. Só aparece quem tem o perfil ${rotuloDoPerfil(guilda.perfilAlvo)}` : ""}.` : undefined}
        onVoltar={() => router.back()} rodape={guilda ? rodape : undefined} palette={palette} reduzido={reduzido}>
        {!pronto ? <ActivityIndicator color={palette.accent} /> : !guilda ? (
          <Text style={[s.dica, { color: palette.textMuted }]}>Você não está mais nesta guilda.</Text>
        ) : (
          <>
            {/* Quem está, quem você marcou (com a cor do perfil) e as vagas que ainda sobram. */}
            <BrasaoDaGuilda nome={guilda.nome} emblema={guilda.emblema} subtitulo={guilda.modoPerfil === "perfil" ? `Só ${rotuloDoPerfil(guilda.perfilAlvo)}` : "Mista"}
              integrantes={[
                ...guilda.membros.map((m) => lutadorDe(m.alunoId, m.nome)),
                ...marcados.slice(0, vagas).map((id) => lutadorDe(id)),
                ...Array.from({ length: Math.max(0, vagas - marcados.length) }, () => null),
              ]}
              destaque={marcados} chave={String(marcados.length)} palette={palette} reduzido={reduzido} />
            <CampoDeBusca valor={busca} onMudar={setBusca} rotulo="Buscar colega pelo nome" achados={achados.length} total={candidatos.length} palette={palette} />
            <View style={s.lista}>
              {achados.map((p) => {
                const marcado = marcados.includes(p.alunoId);
                return (
                  <Pressable key={p.alunoId} onPress={() => alternar(p.alunoId)} accessibilityRole="checkbox" accessibilityState={{ checked: marcado }}
                    accessibilityLabel={`${p.apelido || p.nome}${p.online ? ", online" : ""}${p.status === "friend" ? ", amigo" : ""}`}
                    style={[s.linha, { borderColor: marcado ? superficiesDaEtapa(palette).contornoAtivo : superficiesDaEtapa(palette).contorno, borderWidth: marcado ? 2 : 1, backgroundColor: marcado ? superficiesDaEtapa(palette).pecaAtiva : superficiesDaEtapa(palette).peca }]}>
                    <HaloDaEscolha ativa={marcado} palette={palette} reduzido={reduzido} raio={16} />
                    <LuzDaPeca palette={palette} raio={16} />
                    <RostoNaArena lutador={lutadorDe(p.alunoId)} tamanho={40} cor={marcado ? palette.accent : superficiesDaEtapa(palette).contorno} palette={palette} reduzido semNome />
                    <View style={s.linhaTexto}>
                      <Text numberOfLines={1} style={[s.nome, { color: palette.text }]}>{p.apelido || p.nome}</Text>
                      <Text style={[s.dica, { color: palette.textMuted }]}>{[p.online ? "Online" : null, p.status === "friend" ? "Amigo" : null, p.guildaNome ? `Na guilda ${p.guildaNome}` : null].filter(Boolean).join(" · ") || "Colega da turma"}</Text>
                    </View>
                    <MaterialCommunityIcons name={marcado ? "checkbox-marked" : "checkbox-blank-outline"} size={24} color={marcado ? palette.accent : palette.textMuted} />
                  </Pressable>
                );
              })}
              {!candidatos.length ? <Text style={[s.dica, { color: palette.textMuted }]}>Ninguém da turma pode receber convite agora.</Text> : null}
            </View>
          </>
        )}
      </TelaEmEtapas>
    </PalcoDaArena>
  );
}

const s = StyleSheet.create({
  lista: { gap: 8 },
  linha: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, minHeight: 64 },
  linhaTexto: { flex: 1, minWidth: 0, gap: 2 },
  nome: { fontFamily: FontFamily.interMedium, fontSize: 15, fontWeight: "700" },
  dica: { fontSize: 12, lineHeight: 17 },
  resultado: { gap: 2 },
  ok: { fontSize: 13, textAlign: "center", fontWeight: "700" },
  falha: { fontSize: 12, textAlign: "center" },
  botao: { minHeight: 54, borderRadius: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  botaoTexto: { fontFamily: FontFamily.inikaBold, fontSize: 18 },
});
