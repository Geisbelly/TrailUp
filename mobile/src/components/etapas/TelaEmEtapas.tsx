import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEntrada } from "@/components/arena/animacoes";
import { textoDeBusca } from "@/services/social/etapasModel";
import { useMovimentoReduzido } from "@/hooks/useMovimentoReduzido";
import { CartaoPrincipal, FundoDoBotao, HaloDaEscolha, LuzDaPeca } from "./efeitos";
import { superficiesDaEtapa } from "./superficies";
import { FontFamily } from "@/styles/GlobalStyle";
import type { ProfileShellPalette } from "@/utils/profileShellTheme";

type Props = {
  /** Posição da etapa, começando em 0. */
  etapa: number;
  total: number;
  titulo: string;
  /** O jogo que está sendo montado ("Arena", "Desafio da guilda"), acima do título. */
  jogo: string;
  /** Uma linha sob o título, com o que esta etapa decide. */
  ajuda?: string;
  onVoltar: () => void;
  /** O que fica fixo no rodapé: "Continuar" ou o botão final do fluxo. */
  rodape?: React.ReactNode;
  palette: ProfileShellPalette;
  reduzido: boolean;
  children: React.ReactNode;
};

/**
 * A página de uma etapa (spec `2026-12-12-social-em-etapas-design.md`): o progresso no topo,
 * a seta que volta uma etapa (na primeira, sai), uma decisão só no meio e o rodapé fixo. Cada
 * troca de etapa entra com a mesma animação, para o aluno ver que avançou.
 */
export function TelaEmEtapas({ etapa, total, titulo, jogo, ajuda, onVoltar, rodape, palette, reduzido, children }: Props) {
  const entrada = useEntrada(reduzido, 0, `${etapa}-${titulo}`);
  const sup = superficiesDaEtapa(palette);
  return (
    <SafeAreaView style={s.tela} edges={["top", "bottom"]}>
      {/* O cartão principal é a base de tudo: o cenário fica só na moldura em volta, em vez de
          disputar a atenção com cada peça da etapa. */}
      <CartaoPrincipal palette={palette} reduzido={reduzido} style={s.base}>
      <View style={[s.topo, { borderBottomColor: sup.contorno }]}>
        <Pressable onPress={onVoltar} accessibilityRole="button" accessibilityLabel={etapa === 0 ? "Voltar" : "Voltar uma etapa"} hitSlop={10}
          style={[s.voltar, { borderColor: sup.contorno, backgroundColor: sup.peca }]}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={palette.text} />
        </Pressable>
        <View style={s.topoTexto}>
          <Text style={[s.jogo, { color: palette.accent }]}>{jogo.toUpperCase()}{total > 1 ? ` · ETAPA ${etapa + 1} DE ${total}` : ""}</Text>
          {/* Página única (convidar) não tem trilho: "etapa 1 de 1" não diz nada. */}
          {total > 1 ? (
            <View style={s.trilho} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: total, now: etapa + 1 }}>
              {Array.from({ length: total }, (_, i) => (
                <View key={i} style={[s.segmento, { backgroundColor: i <= etapa ? palette.accent : sup.recuo }]} />
              ))}
            </View>
          ) : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={s.rolagem} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Animated.View style={[s.corpo, entrada]}>
          <View style={s.cabeca}>
            <Text accessibilityRole="header" style={[s.titulo, { color: palette.text }]}>{titulo}</Text>
            {ajuda ? <Text style={[s.ajuda, { color: palette.textMuted }]}>{ajuda}</Text> : null}
          </View>
          {children}
        </Animated.View>
      </ScrollView>
      {rodape ? <View style={[s.rodape, { borderTopColor: sup.contorno }]}>{rodape}</View> : null}
      </CartaoPrincipal>
    </SafeAreaView>
  );
}

/** "Continuar" do rodapé. Desligado continua legível, com o que falta escrito acima. */
export function BotaoContinuar({ falta, onPress, rotulo = "Continuar", palette }: { falta: string | null; onPress: () => void; rotulo?: string; palette: ProfileShellPalette }) {
  const ligado = !falta;
  const sup = superficiesDaEtapa(palette);
  const reduzido = useMovimentoReduzido();
  return (
    <>
      {falta ? <Text style={[s.falta, { color: sup.textoApagado }]}>{falta}</Text> : null}
      <Pressable disabled={!ligado} onPress={onPress} accessibilityRole="button" accessibilityLabel={rotulo} accessibilityState={{ disabled: !ligado }}
        style={[s.continuar, ligado ? { backgroundColor: palette.accent, shadowColor: palette.accent } : { backgroundColor: sup.peca, borderWidth: 1, borderColor: sup.contorno, shadowOpacity: 0 }]}>
        {ligado ? <FundoDoBotao palette={palette} reduzido={reduzido} /> : null}
        <Text style={[s.continuarTexto, { color: ligado ? palette.background : sup.textoApagado }]}>{rotulo}</Text>
        <MaterialCommunityIcons name="arrow-right" size={20} color={ligado ? palette.background : sup.textoApagado} />
      </Pressable>
    </>
  );
}

// Na web o navegador desenha o próprio contorno de foco dentro da caixa, que já muda de cor.
const SEM_CONTORNO_NA_WEB = (Platform.OS === "web" ? { outlineStyle: "none" } : null) as TextStyle | null;

/** Campo de busca das listas de gente e de guilda: sem acento e sem diferença de maiúscula. */
export function CampoDeBusca({ valor, onMudar, rotulo, achados, total, palette }: {
  valor: string; onMudar: (v: string) => void; rotulo: string; achados: number; total: number; palette: ProfileShellPalette;
}) {
  const buscando = Boolean(textoDeBusca(valor));
  const sup = superficiesDaEtapa(palette);
  return (
    <View style={s.buscaCaixa}>
      <View style={[s.busca, { borderColor: buscando ? sup.contornoAtivo : sup.contorno, backgroundColor: sup.peca }]}>
        <LuzDaPeca palette={palette} raio={14} />
        <MaterialCommunityIcons name="magnify" size={20} color={sup.textoApagado} />
        <TextInput value={valor} onChangeText={onMudar} placeholder={rotulo} placeholderTextColor={sup.textoApagado} accessibilityLabel={rotulo}
          autoCorrect={false} autoCapitalize="none" returnKeyType="search" style={[s.buscaTexto, SEM_CONTORNO_NA_WEB, { color: palette.text }]} />
        {valor ? (
          <Pressable onPress={() => onMudar("")} accessibilityRole="button" accessibilityLabel="Limpar a busca" hitSlop={8}>
            <MaterialCommunityIcons name="close" size={18} color={palette.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {buscando ? (
        <Text accessibilityLiveRegion="polite" style={[s.contagem, { color: palette.textMuted }]}>
          {achados ? `${achados} de ${total}` : "Ninguém com esse nome."}
        </Text>
      ) : null}
    </View>
  );
}

/** Opção de uma etapa de escolha única: ícone, nome e o que ela faz. */
export function OpcaoDaEtapa({ icone, rotulo, texto, ativa, desligada, onPress, palette, reduzido, indice = 0 }: {
  icone: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  rotulo: string;
  texto: string;
  ativa: boolean;
  desligada?: boolean;
  onPress: () => void;
  palette: ProfileShellPalette;
  reduzido: boolean;
  indice?: number;
}) {
  const entrada = useEntrada(reduzido, 80 + indice * 70);
  const sup = superficiesDaEtapa(palette);
  return (
    <Animated.View style={entrada}>
      <Pressable disabled={desligada} onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: ativa, disabled: desligada }} accessibilityLabel={`${rotulo}. ${texto}`}
        style={[s.opcao, { borderColor: ativa ? sup.contornoAtivo : sup.contorno, borderWidth: ativa ? 2.5 : 1, backgroundColor: ativa ? sup.pecaAtiva : sup.peca, opacity: desligada ? 0.65 : 1 }]}>
        <HaloDaEscolha ativa={ativa} palette={palette} reduzido={reduzido} />
        <LuzDaPeca palette={palette} raio={18} />
        <View style={[s.opcaoIcone, { backgroundColor: ativa ? palette.accent : sup.recuo, borderColor: ativa ? palette.accent : sup.contorno }]}>
          <MaterialCommunityIcons name={icone} size={26} color={ativa ? palette.background : palette.accent} />
        </View>
        <View style={s.opcaoTexto}>
          <Text style={[s.opcaoRotulo, { color: palette.text }]}>{rotulo}</Text>
          <Text style={[s.opcaoAjuda, { color: palette.textMuted }]}>{texto}</Text>
        </View>
        <MaterialCommunityIcons name={ativa ? "radiobox-marked" : "radiobox-blank"} size={22} color={ativa ? palette.accent : sup.textoApagado} />
      </Pressable>
    </Animated.View>
  );
}

/** Uma linha do resumo da confirmação; tocar leva à etapa que a decide. */
export function LinhaDoResumo({ rotulo, valor, onPress, palette }: { rotulo: string; valor: string; onPress?: () => void; palette: ProfileShellPalette }) {
  const sup = superficiesDaEtapa(palette);
  return (
    <Pressable disabled={!onPress} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${rotulo}: ${valor}${onPress ? ". Toque para mudar" : ""}`}
      style={[s.resumo, { borderColor: sup.contorno, backgroundColor: sup.peca }]}>
      <LuzDaPeca palette={palette} raio={14} />
      <Text style={[s.resumoRotulo, { color: sup.textoApagado }]}>{rotulo}</Text>
      <Text numberOfLines={2} style={[s.resumoValor, { color: palette.text }]}>{valor}</Text>
      {onPress ? <Text style={[s.resumoMudar, { color: palette.accent }]}>Mudar</Text> : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, width: "100%", maxWidth: 820, alignSelf: "center" },
  base: { flex: 1, margin: 12 },
  topo: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12, borderBottomWidth: 1 },
  voltar: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: "center", justifyContent: "center", },
  topoTexto: { flex: 1, gap: 8 },
  jogo: { fontFamily: FontFamily.poppinsExtraBold, fontSize: 11, letterSpacing: 1.1 },
  trilho: { flexDirection: "row", gap: 6 },
  segmento: { flex: 1, height: 5, borderRadius: 3 },
  rolagem: { padding: 18, paddingBottom: 28 },
  corpo: { gap: 16 },
  cabeca: { gap: 4 },
  titulo: { fontFamily: FontFamily.inikaBold, fontSize: 26 },
  ajuda: { fontFamily: FontFamily.interMedium, fontSize: 14, lineHeight: 20 },
  rodape: { borderTopWidth: 1, paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  falta: { fontSize: 13, textAlign: "center" },
  continuar: { minHeight: 54, borderRadius: 16, shadowOpacity: 0.55, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 6, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  continuarTexto: { fontFamily: FontFamily.inikaBold, fontSize: 18 },
  buscaCaixa: { gap: 6 },
  busca: { flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 12, minHeight: 48 },
  buscaTexto: { flex: 1, minWidth: 0, fontFamily: FontFamily.interMedium, fontSize: 16, paddingVertical: 10 },
  contagem: { fontSize: 12 },
  opcao: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 18, padding: 14, minHeight: 80 },
  opcaoIcone: { width: 50, height: 50, borderRadius: 15, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  opcaoTexto: { flex: 1, gap: 3 },
  opcaoRotulo: { fontFamily: FontFamily.inikaBold, fontSize: 18 },
  opcaoAjuda: { fontFamily: FontFamily.interMedium, fontSize: 13, lineHeight: 18 },
  resumo: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
  resumoRotulo: { width: 110, fontSize: 12, fontFamily: FontFamily.poppinsExtraBold, letterSpacing: 0.4 },
  resumoValor: { flex: 1, fontFamily: FontFamily.interMedium, fontSize: 15 },
  resumoMudar: { fontSize: 13, fontWeight: "800" },
});
