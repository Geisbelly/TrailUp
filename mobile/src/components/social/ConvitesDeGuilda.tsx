import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GuildIcon } from "@/assets/social/guild-icons";
import { aceitarConviteGuilda, recusarConviteGuilda } from "@/services/social/guildService";
import type { Guild } from "@/services/social/guildModel";
import type { ProfileShellPalette } from "@/utils/profileShellTheme";

/** Os convites de guilda que o aluno recebeu, com a guilda de cada um. */
export function convitesDeGuildaRecebidos(guildas: Guild[]) {
  return guildas.flatMap((guilda) => guilda.convitesRecebidos.map((convite) => ({ convite, guilda })));
}

/**
 * Convites de guilda dentro de "Convites" (achado 19 dos testes dos jogos). Antes eles só apareciam
 * na seção Guildas, no fim da página, e não contavam em "Convites": quem era convidado não tinha
 * como saber. A seção Guildas continua mostrando os mesmos convites.
 */
export function ConvitesDeGuilda({
  guildas,
  palette,
  onReload,
}: {
  guildas: Guild[];
  palette: ProfileShellPalette;
  onReload: () => void | Promise<void>;
}) {
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const convites = convitesDeGuildaRecebidos(guildas);
  if (convites.length === 0) return null;

  const responder = async (conviteId: string, aceitar: boolean) => {
    setOcupado(conviteId);
    setErro(null);
    try {
      await (aceitar ? aceitarConviteGuilda(conviteId) : recusarConviteGuilda(conviteId));
      await onReload();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível responder ao convite.");
    } finally {
      setOcupado(null);
    }
  };

  return (
    <View style={s.lista}>
      {convites.map(({ convite, guilda }) => (
        <View key={convite.id} style={[s.cartao, { backgroundColor: palette.surfaceElevated, borderColor: palette.accent }]}>
          <View style={s.topo}>
            <GuildIcon color={palette.accent} size={36} />
            <View style={s.textos}>
              <Text style={[s.rotulo, { color: palette.textMuted }]}>Convite de guilda</Text>
              <Text style={[s.nome, { color: palette.text }]} numberOfLines={2}>{guilda.nome}</Text>
              <Text style={[s.detalhe, { color: palette.textMuted }]}>
                {guilda.membrosAtivos} de {guilda.limiteMembros} membros
              </Text>
            </View>
          </View>
          <View style={s.acoes}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Recusar convite da guilda ${guilda.nome}`}
              disabled={ocupado !== null}
              onPress={() => void responder(convite.id, false)}
              style={[s.botao, { borderColor: palette.border }]}
            >
              <Text style={[s.botaoTexto, { color: palette.text }]}>Recusar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Entrar na guilda ${guilda.nome}`}
              disabled={ocupado !== null}
              onPress={() => void responder(convite.id, true)}
              style={[s.botao, { backgroundColor: palette.accent, borderColor: palette.accent }]}
            >
              <Text style={[s.botaoTexto, { color: palette.background }]}>{ocupado === convite.id ? "Enviando…" : "Entrar"}</Text>
            </Pressable>
          </View>
        </View>
      ))}
      {erro ? <Text accessibilityRole="alert" style={[s.detalhe, { color: palette.textMuted }]}>{erro}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  lista: { gap: 10, marginBottom: 12 },
  cartao: { gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  topo: { flexDirection: "row", alignItems: "center", gap: 12 },
  textos: { flex: 1, gap: 2 },
  rotulo: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase" },
  nome: { fontSize: 16, fontWeight: "700" },
  detalhe: { fontSize: 13 },
  acoes: { flexDirection: "row", gap: 10, justifyContent: "flex-end" },
  botao: { minHeight: 44, minWidth: 96, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  botaoTexto: { fontSize: 14, fontWeight: "700" },
});
