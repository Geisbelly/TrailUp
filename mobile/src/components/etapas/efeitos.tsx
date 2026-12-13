import { LinearGradient } from "expo-linear-gradient";
import tinycolor from "tinycolor2";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { Animated, Easing, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";

import { NATIVO } from "@/components/arena/animacoes";
import type { ProfileShellPalette } from "@/utils/profileShellPalette";

import { camadasDoCartao, superficiesDaEtapa } from "./superficies";

/**
 * A "magia" das telas em etapas e da partida. Nada aqui carrega texto: são camadas por trás do
 * conteúdo (gradiente, aura, partículas) ou por cima sem receber toque (reflexo). O contraste do
 * texto é medido contra a pior cor que estas camadas deixam (`camadasDoCartao`, testado), e tudo
 * fica parado com "Reduzir movimento".
 */

/** Laço de 0 a 1 (ou ida e volta), parado e em `repouso` com movimento reduzido. */
function useLaco(reduzido: boolean, duracao: number, { vaiEVolta = false, atraso = 0, repouso = 0 } = {}) {
  const v = useRef(new Animated.Value(repouso)).current;
  useEffect(() => {
    if (reduzido) {
      v.setValue(repouso);
      return;
    }
    v.setValue(0);
    const ida = Animated.timing(v, { toValue: 1, duration: duracao, delay: atraso, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVO });
    const laco = Animated.loop(
      vaiEVolta ? Animated.sequence([ida, Animated.timing(v, { toValue: 0, duration: duracao, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVO })]) : ida,
    );
    laco.start();
    return () => laco.stop();
  }, [reduzido, duracao, vaiEVolta, atraso, repouso, v]);
  return v;
}

/** Faixa de luz diagonal que atravessa o elemento. `largura` é a do elemento, medida no layout. */
function Reflexo({ largura, reduzido, intervalo, cor }: { largura: number; reduzido: boolean; intervalo: number; cor: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido || !largura) return;
    const laco = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.cubic), useNativeDriver: NATIVO }),
        Animated.delay(intervalo),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: NATIVO }),
      ]),
    );
    laco.start();
    return () => laco.stop();
  }, [reduzido, largura, intervalo, v]);
  if (reduzido || !largura) return null;
  return (
    <Animated.View pointerEvents="none"
      style={[s.reflexo, { transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-160, largura + 40] }) }, { rotate: "18deg" }] }]}>
      <LinearGradient colors={["transparent", cor, "transparent"]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const PARTICULAS = Array.from({ length: 14 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  tamanho: 3 + (i % 4),
  duracao: 9000 + (i % 5) * 1700,
  atraso: (i * 830) % 7000,
  deriva: (i % 2 ? 1 : -1) * (6 + (i % 4) * 3),
}));

function Particula({ x, tamanho, duracao, atraso, deriva, altura, cor }: (typeof PARTICULAS)[number] & { altura: number; cor: string }) {
  const v = useLaco(false, duracao, { atraso });
  return (
    <Animated.View pointerEvents="none"
      style={[s.particula, {
        left: `${x}%`, width: tamanho, height: tamanho, borderRadius: tamanho, backgroundColor: cor, shadowColor: cor,
        opacity: v.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.75, 0.5, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [altura, altura * 0.15] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, deriva, 0] }) },
        ],
      }]} />
  );
}

/** Mancha de luz grande que flutua devagar atrás do conteúdo. */
function Orbe({ cor, reduzido, x, y, periodo }: { cor: string; reduzido: boolean; x: `${number}%`; y: `${number}%`; periodo: number }) {
  const v = useLaco(reduzido, periodo, { vaiEVolta: true, repouso: 0.5 });
  const id = `orbe-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  // O SVG recebe a cor e a força separadas: rgba em stopColor não é lido igual em toda plataforma.
  const luz = tinycolor(cor);
  return (
    <Animated.View pointerEvents="none" style={[s.orbe, { left: x, top: y, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
      transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-30, 30] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [20, -20] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.12] }) }] }]}>
      <Svg width="100%" height="100%" viewBox="0 0 260 260">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={luz.toHexString()} stopOpacity={luz.getAlpha()} />
            <Stop offset="1" stopColor={luz.toHexString()} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx="130" cy="130" r="130" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/**
 * O cartão principal, com vida: gradiente com o tom do perfil no alto, aura na borda que respira,
 * um reflexo que o atravessa de tempos em tempos e partículas subindo atrás do conteúdo.
 */
export function CartaoPrincipal({ palette, reduzido, children, style }: { palette: ProfileShellPalette; reduzido: boolean; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const sup = superficiesDaEtapa(palette);
  const camadas = camadasDoCartao(palette);
  const [medida, setMedida] = useState({ largura: 0, altura: 0 });
  const aura = useLaco(reduzido, 2600, { vaiEVolta: true, repouso: 0.5 });
  const aoMedir = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (Math.abs(width - medida.largura) > 1 || Math.abs(height - medida.altura) > 1) setMedida({ largura: width, altura: height });
  };
  const particulas = useMemo(() => (reduzido || !medida.altura ? null : PARTICULAS.map((p, i) => (
    <Particula key={i} {...p} altura={medida.altura} cor={i % 3 ? palette.accent : palette.text} />
  ))), [reduzido, medida.altura, palette.accent, palette.text]);

  return (
    <View style={[s.cartao, style]} onLayout={aoMedir}>
      <LinearGradient colors={camadas.gradiente} locations={[0, 0.35, 1]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={[camadas.brilhoDoTopo, "transparent"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={s.brilhoDoTopo} pointerEvents="none" />
      <Orbe cor={camadas.orbe} reduzido={reduzido} x="-20%" y="30%" periodo={7000} />
      <Orbe cor={camadas.orbe} reduzido={reduzido} x="55%" y="60%" periodo={9000} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>{particulas}</View>
      <Reflexo largura={medida.largura} reduzido={reduzido} intervalo={6500} cor={camadas.reflexo} />
      <View style={s.conteudo}>{children}</View>
      {/* A borda em duas camadas: a fixa garante o 3:1; a de cima, com o accent, respira. */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.borda, { borderColor: sup.contorno }]} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.borda, { borderColor: palette.accent, opacity: aura.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.85] }) }]} />
    </View>
  );
}

/** Luz no alto de uma peça, para ela ter volume em vez de um bloco chapado. */
export function LuzDaPeca({ palette, raio = 16 }: { palette: ProfileShellPalette; raio?: number }) {
  return (
    <LinearGradient pointerEvents="none" colors={[camadasDoCartao(palette).luzDaPeca, "transparent"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.7 }}
      style={[StyleSheet.absoluteFill, { borderRadius: raio }]} />
  );
}

/** Halo que pulsa em volta da peça escolhida. Fica atrás do conteúdo; a escolha continua na borda e na marca. */
export function HaloDaEscolha({ ativa, palette, reduzido, raio = 18 }: { ativa: boolean; palette: ProfileShellPalette; reduzido: boolean; raio?: number }) {
  const v = useLaco(reduzido || !ativa, 1400, { vaiEVolta: true, repouso: 0.6 });
  const entrada = useRef(new Animated.Value(ativa ? 1 : 0)).current;
  useEffect(() => {
    if (reduzido) {
      entrada.setValue(ativa ? 1 : 0);
      return;
    }
    Animated.spring(entrada, { toValue: ativa ? 1 : 0, friction: 6, tension: 90, useNativeDriver: NATIVO }).start();
  }, [ativa, reduzido, entrada]);
  return (
    <Animated.View pointerEvents="none"
      style={[s.halo, {
        borderRadius: raio + 4, borderColor: palette.accent, shadowColor: palette.accent,
        opacity: Animated.multiply(entrada, v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.9] })),
        transform: [{ scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
      }]} />
  );
}

/** Fundo do botão principal ligado: gradiente do accent e um reflexo que corre. */
export function FundoDoBotao({ palette, reduzido, raio = 16 }: { palette: ProfileShellPalette; reduzido: boolean; raio?: number }) {
  const [largura, setLargura] = useState(0);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: raio, overflow: "hidden" }]} onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
      <LinearGradient colors={camadasDoCartao(palette).botao} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Reflexo largura={largura} reduzido={reduzido} intervalo={2600} cor="rgba(255,255,255,0.32)" />
    </View>
  );
}

const s = StyleSheet.create({
  cartao: { overflow: "hidden", borderRadius: 24, shadowColor: "#000", shadowOpacity: 0.45, shadowRadius: 30, shadowOffset: { width: 0, height: 12 }, elevation: 12 },
  conteudo: { flex: 1 },
  borda: { borderWidth: 1.5, borderRadius: 24 },
  brilhoDoTopo: { position: "absolute", top: 0, left: 0, right: 0, height: 180 },
  reflexo: { position: "absolute", top: -60, bottom: -60, width: 110 },
  particula: { position: "absolute", top: 0, shadowOpacity: 1, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  orbe: { position: "absolute", width: 260, height: 260, borderRadius: 130 },
  halo: { position: "absolute", top: -4, left: -4, right: -4, bottom: -4, borderWidth: 2, shadowOpacity: 0.9, shadowRadius: 14, shadowOffset: { width: 0, height: 0 } },
});
