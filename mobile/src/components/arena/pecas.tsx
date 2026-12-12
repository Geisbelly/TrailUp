import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { FramedProfileImage } from "@/components/FramedProfileImage";
import { rankingArenas } from "@/constants/designAssets";
import { normalizeBrainHexProfile, type BrainHexProfile } from "@/constants/brainHexProfiles";
import { FontFamily } from "@/styles/GlobalStyle";
import type { ProfileShellPalette } from "@/utils/profileShellTheme";
import { NATIVO, usePulso } from "./animacoes";

/** Cores de estado fixas, como no resto do app (AAA): não derivam do accent do perfil. */
export const COR_ACERTO = "#62db9b";
export const COR_ERRO = "#ff9c9c";
/**
 * Fundo dos cartões sobre o cenário. Quase sólido de propósito: com o cenário vazando por trás
 * (os 35% a 72% da primeira versão), o texto perdia contraste conforme a arte de cada perfil.
 * O estado ativo é marcado pela borda e pela cor do texto, nunca por um fundo translúcido.
 */
export const FUNDO_DO_CARTAO = "rgba(9,10,18,0.95)";
/** Para peças menores dentro do palco (botão de voltar, vaga vazia, ícone do escudo). */
export const FUNDO_DA_PECA = "rgba(9,10,18,0.9)";
export const COR_RIVAL = "#ff7a6b";

/** Brasas subindo pelo cenário. Poucas e lentas: é ambiente, não efeito. */
function Brasa({ indice, cor, reduzido }: { indice: number; cor: string; reduzido: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  const { esquerda, tamanho, duracao, atraso } = useMemo(
    () => ({ esquerda: `${(indice * 37 + 11) % 96}%` as const, tamanho: 3 + (indice % 3) * 2, duracao: 5200 + (indice % 4) * 1300, atraso: (indice * 830) % 4000 }),
    [indice],
  );
  useEffect(() => {
    if (reduzido) return;
    const laco = Animated.loop(Animated.sequence([Animated.delay(atraso), Animated.timing(v, { toValue: 1, duration: duracao, easing: Easing.linear, useNativeDriver: NATIVO }), Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: NATIVO })]));
    laco.start();
    return () => laco.stop();
  }, [reduzido, v, atraso, duracao]);
  if (reduzido) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        bottom: 0,
        left: esquerda,
        width: tamanho,
        height: tamanho,
        borderRadius: tamanho,
        backgroundColor: cor,
        opacity: v.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.85, 0.5, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -520] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, indice % 2 ? 18 : -18, 0] }) },
        ],
      }}
    />
  );
}

/**
 * O cenário das telas da Arena: a arena do perfil (a mesma arte do ranking e do cartão "Arena da
 * turma"), escurecida para o texto ler AAA, com brasas da cor do perfil subindo.
 */
export function PalcoDaArena({ profile, palette, reduzido, children }: { profile: BrainHexProfile; palette: ProfileShellPalette; reduzido: boolean; children: React.ReactNode }) {
  return (
    <View style={[s.palco, { backgroundColor: palette.background }]}>
      <Image source={rankingArenas[profile]} resizeMode="cover" style={s.palcoImagem} accessibilityIgnoresInvertColors />
      <LinearGradient colors={["rgba(0,0,0,0.5)", "rgba(0,0,0,0.7)", palette.background]} locations={[0, 0.45, 0.92]} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {Array.from({ length: 12 }, (_, i) => <Brasa key={i} indice={i} cor={palette.accent} reduzido={reduzido} />)}
      </View>
      {children}
    </View>
  );
}

export type Lutador = { alunoId: string; nome: string; perfil: string | null; fotoUrl: string | null; online?: boolean };

/**
 * O rosto de quem luta, com a moldura do perfil dele. Sem lutador é a vaga vazia, que pulsa quando
 * é a próxima a ser preenchida.
 */
export function RostoNaArena({
  lutador,
  tamanho = 64,
  cor,
  palette,
  reduzido,
  ativa = false,
  legenda,
  onPress,
  rotuloVazio = "Vaga livre",
  semNome = false,
  style,
}: {
  lutador: Lutador | null;
  tamanho?: number;
  cor: string;
  palette: ProfileShellPalette;
  reduzido: boolean;
  ativa?: boolean;
  legenda?: string | null;
  onPress?: () => void;
  rotuloVazio?: string;
  /** Para listas que já escrevem o nome ao lado do rosto. */
  semNome?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const pulso = usePulso(reduzido, ativa && !lutador, 1.1, 900);
  const entrada = useRef(new Animated.Value(lutador ? 1 : 0)).current;
  useEffect(() => {
    if (!lutador) {
      entrada.setValue(0);
      return;
    }
    if (reduzido) {
      entrada.setValue(1);
      return;
    }
    entrada.setValue(0.4);
    Animated.spring(entrada, { toValue: 1, friction: 5, tension: 140, useNativeDriver: NATIVO }).start();
  }, [lutador, reduzido, entrada]);

  const nome = lutador ? lutador.nome.split(" ")[0] : null;
  const corpo = lutador ? (
    <Animated.View style={{ transform: [{ scale: entrada }] }}>
      <View style={[s.aro, { borderColor: cor, borderRadius: tamanho, shadowColor: cor }]}>
        <FramedProfileImage profile={normalizeBrainHexProfile(lutador.perfil)} source={lutador.fotoUrl ? { uri: lutador.fotoUrl } : undefined} size={tamanho} />
      </View>
    </Animated.View>
  ) : (
    <Animated.View style={[s.vazia, { width: tamanho, height: tamanho, borderRadius: tamanho, borderColor: ativa ? cor : palette.borderStrong, backgroundColor: FUNDO_DA_PECA, transform: [{ scale: pulso.escala }] }]}>
      <MaterialCommunityIcons name="account-question" size={tamanho * 0.42} color={ativa ? cor : palette.textMuted} />
    </Animated.View>
  );
  return (
    <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? "button" : undefined} accessibilityLabel={lutador ? `${lutador.nome}${legenda ? `, ${legenda}` : ""}` : rotuloVazio} style={[s.rosto, style]} hitSlop={6}>
      {corpo}
      {semNome ? null : <Text numberOfLines={1} style={[s.rostoNome, { color: lutador ? palette.text : palette.textMuted, maxWidth: tamanho + 36 }]}>{nome ?? (ativa ? "Escolha" : "?")}</Text>}
      {legenda ? <Text numberOfLines={1} style={[s.rostoLegenda, { color: palette.textMuted, maxWidth: tamanho + 40 }]}>{legenda}</Text> : null}
    </Pressable>
  );
}

/** O "VS" do meio do confronto: brilha e respira. */
export function EmblemaVs({ palette, reduzido, tamanho = 58, escala }: { palette: ProfileShellPalette; reduzido: boolean; tamanho?: number; escala?: Animated.AnimatedInterpolation<number> | Animated.Value }) {
  const pulso = usePulso(reduzido, true, 1.12, 1600);
  return (
    <Animated.View style={{ transform: [{ scale: escala ?? 1 }] }}>
      <View style={[s.vs, { width: tamanho, height: tamanho, borderRadius: tamanho, borderColor: palette.accent, backgroundColor: palette.background }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: tamanho, backgroundColor: palette.accentSoft, opacity: pulso.valor, transform: [{ scale: pulso.escala }] }]} />
        <Text style={[s.vsTexto, { color: palette.accent, fontSize: tamanho * 0.36 }]}>VS</Text>
      </View>
    </Animated.View>
  );
}

/** Barra de energia de um lado do placar: enche com os acertos, animada. */
export function BarraDeEnergia({ fracao, cor, palette, reduzido, invertida = false }: { fracao: number; cor: string; palette: ProfileShellPalette; reduzido: boolean; invertida?: boolean }) {
  const v = useRef(new Animated.Value(fracao)).current;
  const brilho = useRef(new Animated.Value(0)).current;
  const anterior = useRef(fracao);
  useEffect(() => {
    if (reduzido) {
      v.setValue(fracao);
      anterior.current = fracao;
      return;
    }
    Animated.timing(v, { toValue: fracao, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    if (fracao > anterior.current) {
      brilho.setValue(1);
      Animated.timing(brilho, { toValue: 0, duration: 900, useNativeDriver: false }).start();
    }
    anterior.current = fracao;
  }, [fracao, reduzido, v, brilho]);
  return (
    <View style={[s.barra, { borderColor: palette.border, flexDirection: invertida ? "row-reverse" : "row" }]}>
      <Animated.View style={{ width: v.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }), backgroundColor: cor, borderRadius: 999 }} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "#ffffff", opacity: brilho.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }), borderRadius: 999 }]} />
    </View>
  );
}

const s = StyleSheet.create({
  palco: { flex: 1, overflow: "hidden" },
  // Largura e altura explícitas: na web o `absoluteFill` deixava a arte com a largura natural dela.
  palcoImagem: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: 0.9 },
  rosto: { alignItems: "center", gap: 4 },
  aro: { borderWidth: 2, padding: 2, shadowOpacity: 0.7, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
  vazia: { alignItems: "center", justifyContent: "center", borderWidth: 2, borderStyle: "dashed" },
  rostoNome: { fontFamily: FontFamily.interMedium, fontSize: 13, fontWeight: "700" },
  rostoLegenda: { fontSize: 11 },
  vs: { alignItems: "center", justifyContent: "center", borderWidth: 2, overflow: "hidden" },
  vsTexto: { fontFamily: FontFamily.inikaBold, letterSpacing: 1 },
  barra: { height: 12, borderRadius: 999, borderWidth: 1, overflow: "hidden", backgroundColor: "rgba(0,0,0,0.45)" },
});
