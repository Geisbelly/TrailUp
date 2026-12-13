import { fecharPresencaAntesDeSair } from "@/services/encerrarSessao";
import { encerrarSessao as encerrarSessaoDePresenca } from "@/services/notificacoesDb";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "@/database/supabase";
import { getProfileArtwork } from "@/constants/designAssets";
import type { Classe } from "@/models/Classe";
import { FontFamily } from "@/styles/GlobalStyle";
import { getProfileShellPalette } from "@/utils/profileShellTheme";
import { porcentagemDaTurma } from "@/utils/progressoDaTurma";
import { ProfessorDaTurma } from "@/components/social/ProfessorDaTurma";
import { ProfessorProfileModal } from "@/components/social/ProfessorProfileModal";
import { rotuloDaTurma } from "@/utils/rotuloDaTurma";
import { EsqueletoDasTurmas } from "@/components/carregamento/EsqueletoDasTurmas";

type Props = {
  classes: Classe[];
  carregando: boolean;
  erro: Error | null;
  perfil: string;
  onSelect: (classeId: number) => void;
  onRetry: () => Promise<void>;
  /** Tenta de novo só a turma cujo detalhe não carregou. */
  onRetryTurma: (classeId: number) => Promise<void>;
};

/**
 * Escolha de turma (mobile-v1, `03-trilha.html`, estado "Escolha de turma"): o cenário
 * do perfil ao fundo, o título à esquerda e, em cada turma, a matéria numa pílula, o
 * professor, o progresso e o botão "Entrar na turma".
 */
export default function SelecionarTurmaScreen({ classes, carregando, erro, perfil, onSelect, onRetry, onRetryTurma }: Props) {
  const palette = getProfileShellPalette(perfil);
  const [saindo, setSaindo] = useState(false);
  const [perfilDaTurma, setPerfilDaTurma] = useState<number | null>(null);
  const [tentando, setTentando] = useState<number[]>([]);

  const tentarTurma = async (classeId: number) => {
    setTentando((ids) => [...ids, classeId]);
    try {
      await onRetryTurma(classeId);
    } finally {
      setTentando((ids) => ids.filter((id) => id !== classeId));
    }
  };
  const [erroSaida, setErroSaida] = useState<string | null>(null);

  const sair = async () => {
    setSaindo(true);
    setErroSaida(null);
    try {
      await fecharPresencaAntesDeSair(encerrarSessaoDePresenca);
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      // O guard de sessão envia para o login, como nos demais fluxos de auth.
    } catch {
      setErroSaida("Não foi possível sair. Tente novamente.");
    } finally {
      setSaindo(false);
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: palette.background }]}>
      <View accessible={false} style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
        <Image source={getProfileArtwork(perfil, "trail")} resizeMode="cover" style={styles.cenario} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.background, opacity: 0.3 }]} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>Escolha sua turma</Text>
          <Text style={[styles.description, { color: palette.textMuted }]}>
            {classes.length > 0
              ? `Você está em ${classes.length} ${classes.length === 1 ? "turma" : "turmas"}. Escolha por onde continuar.`
              : "Em qual turma você quer estudar agora?"}
          </Text>
        </View>

        {carregando ? (
          <EsqueletoDasTurmas palette={palette} variante="lista" />
        ) : erro ? (
          <View style={[styles.feedback, styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text accessibilityRole="alert" style={[styles.cardTitle, { color: palette.text }]}>Não foi possível carregar suas turmas</Text>
            <Text style={[styles.description, { color: palette.textMuted }]}>Verifique sua conexão e tente novamente.</Text>
          </View>
        ) : classes.length === 0 ? (
          <View style={[styles.feedback, styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>Você ainda não está em uma turma</Text>
            <Text style={[styles.description, { color: palette.textMuted }]}>
              Peça ao professor para adicionar você à turma. Depois, toque em atualizar.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {classes.map((classe) => {
              const { materia, titulo, professor, descricaoAcessivel } = rotuloDaTurma(classe.resumo);
              if (classe.detalheErro) {
                // Só esta turma não carregou: as outras seguem na lista e esta tem a própria nova tentativa.
                const emTentativa = tentando.includes(classe.classe_id);
                return (
                  <View key={classe.classe_id} style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                    <View style={[styles.materia, { backgroundColor: palette.accentMuted, borderColor: palette.accentSoft }]}>
                      <Text style={[styles.materiaTexto, { color: palette.accent }]}>{materia.toUpperCase()}</Text>
                    </View>
                    <Text style={[styles.cardTitle, { color: palette.text }]}>{titulo}</Text>
                    {professor ? (
                      <ProfessorDaTurma professor={professor} accent={palette.accent} textColor={palette.text} mutedColor={palette.textMuted} onPress={() => setPerfilDaTurma(classe.classe_id)} />
                    ) : null}
                    <Text style={[styles.professor, { color: palette.textMuted }]}>Turma {classe.classe_id}</Text>
                    <View style={styles.avisoTurma}>
                      <MaterialCommunityIcons name="alert-circle-outline" size={18} color={palette.textMuted} />
                      <Text accessibilityRole="alert" style={[styles.professor, styles.avisoTurmaTexto, { color: palette.textMuted }]}>
                        Não conseguimos abrir esta turma agora.
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Tentar de novo a turma ${classe.classe_id}`}
                      disabled={saindo || emTentativa}
                      onPress={() => { void tentarTurma(classe.classe_id); }}
                      style={[styles.entrar, { borderColor: palette.accent, opacity: saindo ? 0.5 : 1 }]}
                    >
                      {emTentativa
                        ? <ActivityIndicator size="small" color={palette.accent} />
                        : <Text style={[styles.entrarTexto, { color: palette.text }]}>Tentar de novo</Text>}
                    </Pressable>
                  </View>
                );
              }
              const progresso = porcentagemDaTurma(classe);
              return (
                <View
                  key={classe.classe_id}
                  style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border, opacity: saindo ? 0.5 : 1 }]}
                >
                  {/* O nome do professor abre o perfil, então não pode ficar dentro do botão de entrar:
                      um botão que envolve outro esconde o de dentro do leitor de tela. */}
                  <Pressable accessible={false} disabled={saindo} onPress={() => onSelect(classe.classe_id)} style={styles.cabecalhoDoCard}>
                    <View style={[styles.materia, { backgroundColor: palette.accentMuted, borderColor: palette.accentSoft }]}>
                      <Text style={[styles.materiaTexto, { color: palette.accent }]}>{materia.toUpperCase()}</Text>
                    </View>
                    <Text style={[styles.cardTitle, { color: palette.text }]}>{titulo}</Text>
                  </Pressable>
                  {professor ? (
                    <ProfessorDaTurma professor={professor} accent={palette.accent} textColor={palette.text} mutedColor={palette.textMuted} onPress={() => setPerfilDaTurma(classe.classe_id)} />
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Entrar em ${descricaoAcessivel}, turma ${classe.classe_id}${professor ? `, professor ${professor}` : ""}, ${progresso}% concluído`}
                    disabled={saindo}
                    onPress={() => onSelect(classe.classe_id)}
                    style={styles.corpoDoCard}
                  >
                    {({ pressed }) => (
                      <>
                        <Text style={[styles.professor, { color: palette.textMuted }]}>Turma {classe.classe_id}</Text>
                        <View style={[styles.trilho, { backgroundColor: palette.background, borderColor: palette.border }]}>
                          <View style={[styles.preenchido, { width: `${progresso}%`, backgroundColor: palette.accent }]} />
                        </View>
                        <Text style={[styles.progresso, { color: palette.textMuted }]}>{progresso}% concluído</Text>
                        <View style={[styles.entrar, { borderColor: palette.accent, backgroundColor: pressed ? palette.surfaceElevated : "transparent" }]}>
                          <Text style={[styles.entrarTexto, { color: palette.text }]}>Entrar na turma</Text>
                        </View>
                      </>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}

        {!carregando ? (
          <Pressable
            accessibilityRole="button"
            disabled={saindo}
            onPress={() => { void onRetry(); }}
            style={[styles.action, { borderColor: palette.borderStrong }]}
          >
            <Text style={[styles.actionText, { color: palette.accent }]}>{erro ? "Tentar novamente" : "Atualizar turmas"}</Text>
          </Pressable>
        ) : null}
        {/* Borda, fundo e ícone: sem eles, com borda transparente e texto apagado, o "Sair" parecia texto solto e não botão. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
          disabled={saindo}
          onPress={() => { void sair(); }}
          style={({ pressed }) => [styles.action, styles.sair, {
            backgroundColor: pressed ? palette.surfaceElevated : palette.surface,
            borderColor: palette.borderStrong,
            opacity: saindo ? 0.6 : 1,
          }]}
        >
          {saindo
            ? <ActivityIndicator size="small" color={palette.textMuted} />
            : <MaterialCommunityIcons name="logout" size={18} color={palette.text} />}
          <Text style={[styles.actionText, styles.sairTexto, { color: palette.text }]}>{saindo ? "Saindo…" : "Sair da conta"}</Text>
        </Pressable>
        {erroSaida ? <Text accessibilityRole="alert" style={[styles.description, { color: palette.text }]}>{erroSaida}</Text> : null}
      </ScrollView>
      {perfilDaTurma !== null ? (
        <ProfessorProfileModal classeId={perfilDaTurma} accent={palette.accent} onClose={() => setPerfilDaTurma(null)} />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  cenario: { width: "100%", height: "100%" },
  content: { flexGrow: 1, width: "100%", maxWidth: 600, alignSelf: "center", paddingHorizontal: 20, paddingTop: 32, paddingBottom: 32, gap: 14 },
  heading: { gap: 6, paddingBottom: 4 },
  title: { fontFamily: FontFamily.inikaBold, fontSize: 26 },
  description: { fontFamily: FontFamily.interMedium, fontSize: 14, lineHeight: 21 },
  feedback: { alignItems: "center", gap: 16, paddingVertical: 28 },
  list: { gap: 12 },
  card: { borderWidth: 1, borderRadius: 14, padding: 16, gap: 8 },
  cabecalhoDoCard: { gap: 8 },
  corpoDoCard: { gap: 8 },
  materia: { alignSelf: "flex-start", borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  materiaTexto: { fontFamily: FontFamily.interMedium, fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  cardTitle: { fontFamily: FontFamily.inikaBold, fontSize: 20 },
  professor: { fontFamily: FontFamily.interMedium, fontSize: 13, lineHeight: 19 },
  trilho: { height: 6, borderRadius: 999, borderWidth: 1, overflow: "hidden", marginTop: 4 },
  preenchido: { height: "100%" },
  progresso: { fontFamily: FontFamily.interMedium, fontSize: 13 },
  entrar: { minHeight: 48, borderWidth: 1, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 6 },
  entrarTexto: { fontFamily: FontFamily.interMedium, fontSize: 14.5, fontWeight: "700" },
  avisoTurma: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  avisoTurmaTexto: { flex: 1 },
  action: { minHeight: 48, borderWidth: 1, borderColor: "transparent", borderRadius: 12, padding: 12, alignItems: "center", justifyContent: "center" },
  actionText: { fontFamily: FontFamily.interMedium, fontSize: 14 },
  sair: { flexDirection: "row", gap: 8 },
  sairTexto: { fontWeight: "700" },
});
