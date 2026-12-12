import { useEffect, useRef } from "react";
import { Animated, Easing, Platform } from "react-native";

/**
 * Movimento das telas da Arena. Tudo pelo `Animated` do React Native, como o resto do app, e tudo
 * com `reduzido` (a preferência "Reduzir movimento" do sistema, `useMovimentoReduzido`): com ela
 * ligada os valores vão direto ao fim, sem trajeto.
 */

// O driver nativo não existe na web: lá o `Animated` roda em JS e avisa a cada animação.
export const NATIVO = Platform.OS !== "web";

/** Entrada de um bloco: sobe e aparece. `atraso` em ms, para entrar em cascata. */
export function useEntrada(reduzido: boolean, atraso = 0, chave: unknown = null) {
  const v = useRef(new Animated.Value(reduzido ? 1 : 0)).current;
  useEffect(() => {
    if (reduzido) {
      v.setValue(1);
      return;
    }
    v.setValue(0);
    const anim = Animated.timing(v, { toValue: 1, duration: 420, delay: atraso, easing: Easing.out(Easing.back(1.4)), useNativeDriver: NATIVO });
    anim.start();
    return () => anim.stop();
  }, [reduzido, atraso, chave, v]);
  return {
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }],
  };
}

/** Respiração contínua (escala 1 → `ate`), para o que espera um toque. Parado quando `ativo` é falso. */
export function usePulso(reduzido: boolean, ativo = true, ate = 1.08, periodo = 1100) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido || !ativo) {
      v.setValue(0);
      return;
    }
    const laco = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: periodo / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVO }),
        Animated.timing(v, { toValue: 0, duration: periodo / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVO }),
      ]),
    );
    laco.start();
    return () => laco.stop();
  }, [reduzido, ativo, periodo, v]);
  return { valor: v, escala: v.interpolate({ inputRange: [0, 1], outputRange: [1, ate] }) };
}

/** Tremida curta, para a resposta errada e o golpe recebido. */
export function tremer(v: Animated.Value, reduzido: boolean, forca = 10) {
  if (reduzido) return;
  v.setValue(0);
  Animated.sequence(
    [forca, -forca, forca * 0.7, -forca * 0.7, forca * 0.3, 0].map((x) =>
      Animated.timing(v, { toValue: x, duration: 55, easing: Easing.linear, useNativeDriver: NATIVO }),
    ),
  ).start();
}

/** Estalo: cresce além e volta, para o acerto e o VS. */
export function estalar(v: Animated.Value, reduzido: boolean, pico = 1.18) {
  if (reduzido) {
    v.setValue(1);
    return;
  }
  v.setValue(1);
  Animated.sequence([
    Animated.timing(v, { toValue: pico, duration: 130, easing: Easing.out(Easing.quad), useNativeDriver: NATIVO }),
    Animated.spring(v, { toValue: 1, friction: 4, tension: 120, useNativeDriver: NATIVO }),
  ]).start();
}

/** Espera em ms, para encadear a coreografia sem prender a tela quando o movimento está reduzido. */
export const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
