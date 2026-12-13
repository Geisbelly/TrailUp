import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";

import { GuildIcon } from "@/assets/social/guild-icons";
import { NATIVO, usePulso } from "@/components/arena/animacoes";
import { RostoNaArena, type Lutador } from "@/components/arena/pecas";
import { camadasDoCartao, superficiesDaEtapa } from "@/components/etapas/superficies";
import { useUrlDeImagem } from "@/hooks/useFonteDeImagem";
import { FontFamily } from "@/styles/GlobalStyle";
import type { ProfileShellPalette } from "@/utils/profileShellPalette";

/** Quantos rostos cabem na fileira antes do "+n". */
const ROSTOS_VISIVEIS = 6;

type Props = {
  nome: string;
  /** Uma linha sob o nome: a composição, o formato do desafio. */
  subtitulo?: string;
  /** Quem aparece na fileira; `null` é vaga livre. */
  integrantes: (Lutador | null)[];
  /** Ids que acabaram de entrar (marcados para convite, o parceiro escolhido): ganham a cor do perfil. */
  destaque?: readonly string[];
  /** O emblema que a guilda escolheu (`guildas.emblema`). */
  emblema: string | null;
  /** A logo enviada (`guildas.logo_url`, referência do Storage ou arquivo local): vai no lugar do emblema. */
  logo?: string | null;
  /** No lugar do emblema: a turma inteira, por exemplo. */
  icone?: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  /** Muda quando a cara da guilda muda (emblema, nome): o brasão estala. */
  chave?: string;
  palette: ProfileShellPalette;
  reduzido: boolean;
};

/**
 * O palco das telas da guilda, como o confronto é o da arena: o emblema num aro que gira devagar e
 * respira, o nome e a fileira de quem está nela. As vagas e quem acabou de ser escolhido aparecem
 * na hora, para a escolha da etapa ter um efeito visível.
 */
export function BrasaoDaGuilda({ nome, emblema, logo, subtitulo, integrantes, destaque = [], icone, chave, palette, reduzido }: Props) {
  const sup = superficiesDaEtapa(palette);
  // A logo do Storage é privada: assina na hora. Arquivo local (a prévia) passa como veio.
  const urlDaLogo = useUrlDeImagem(logo ?? null);
  const giro = useRef(new Animated.Value(0)).current;
  const estalo = useRef(new Animated.Value(1)).current;
  const pulso = usePulso(reduzido, true, 1.06, 2400);

  useEffect(() => {
    if (reduzido) return;
    const laco = Animated.loop(Animated.timing(giro, { toValue: 1, duration: 14000, easing: Easing.linear, useNativeDriver: NATIVO }));
    laco.start();
    return () => laco.stop();
  }, [reduzido, giro]);

  useEffect(() => {
    if (reduzido) return;
    estalo.setValue(0.82);
    Animated.spring(estalo, { toValue: 1, friction: 4, tension: 120, useNativeDriver: NATIVO }).start();
  }, [chave, reduzido, estalo]);

  const visiveis = integrantes.slice(0, ROSTOS_VISIVEIS);
  const resto = integrantes.length - visiveis.length;

  return (
    <View style={[s.palco, { backgroundColor: sup.recuo, borderColor: sup.contorno }]}>
      <LinearGradient pointerEvents="none" colors={[camadasDoCartao(palette).orbe, "transparent"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
      <Animated.View style={[s.emblemaCaixa, { transform: [{ scale: Animated.multiply(estalo, pulso.escala) }] }]}>
        <Animated.View pointerEvents="none"
          style={[s.aro, { borderColor: palette.accent, transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }] }]} />
        <View style={[s.emblema, { backgroundColor: sup.peca, borderColor: palette.accent, shadowColor: palette.accent }]}>
          {icone ? (
            <MaterialCommunityIcons name={icone} size={38} color={palette.accent} />
          ) : urlDaLogo ? (
            <Image source={{ uri: urlDaLogo }} style={s.logo} accessibilityIgnoresInvertColors />
          ) : (
            <GuildIcon emblema={emblema} color={palette.accent} size={42} />
          )}
        </View>
      </Animated.View>
      <View style={s.textos}>
        <Text numberOfLines={1} accessibilityRole="header" style={[s.nome, { color: palette.text }]}>{nome}</Text>
        {subtitulo ? <Text numberOfLines={1} style={[s.subtitulo, { color: palette.textMuted }]}>{subtitulo}</Text> : null}
      </View>
      {visiveis.length ? (
        <View style={s.fileira} accessibilityLabel={`${integrantes.filter(Boolean).length} na guilda, ${integrantes.filter((i) => !i).length} vagas`}>
          {visiveis.map((l, i) => (
            <View key={l ? l.alunoId : `vaga-${i}`} style={{ marginLeft: i ? -8 : 0 }}>
              <RostoNaArena lutador={l} tamanho={34} semNome reduzido={reduzido} palette={palette}
                cor={l && destaque.includes(l.alunoId) ? palette.accent : sup.contorno} ativa={!l && i === integrantes.findIndex((x) => !x)} />
            </View>
          ))}
          {resto > 0 ? <Text style={[s.resto, { color: palette.textMuted }]}>+{resto}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  palco: { borderWidth: 1, borderRadius: 22, paddingVertical: 16, paddingHorizontal: 14, alignItems: "center", gap: 10, overflow: "hidden" },
  emblemaCaixa: { width: 92, height: 92, alignItems: "center", justifyContent: "center" },
  aro: { position: "absolute", width: 92, height: 92, borderRadius: 46, borderWidth: 2, borderStyle: "dashed", opacity: 0.7 },
  logo: { width: 68, height: 68, borderRadius: 34 },
  emblema: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, alignItems: "center", justifyContent: "center", shadowOpacity: 0.8, shadowRadius: 18, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  textos: { alignItems: "center", gap: 2, maxWidth: "100%" },
  nome: { fontFamily: FontFamily.inikaBold, fontSize: 20 },
  subtitulo: { fontSize: 12.5 },
  fileira: { flexDirection: "row", alignItems: "center" },
  resto: { marginLeft: 8, fontFamily: FontFamily.poppinsExtraBold, fontSize: 13 },
});
