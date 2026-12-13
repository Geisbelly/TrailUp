import { AtualizacaoObrigatoriaGate } from "@/components/AtualizacaoObrigatoriaGate";
import { LoadingState } from "@/components/LoadingState";
import { RaizDeGestos } from "@/components/RaizDeGestos";
import { RolagemDoPerfil } from "@/components/RolagemDoPerfil";
import { TelemetryConsentGate } from "@/components/TelemetryConsentGate";
import LoadingScreen from "@/components/funcionais/Loading";
import { DialogProvider, useDialog } from "@/context/DialogContext";
import { PersonalizacaoProviderProvider } from "@/services/personalizacao/PersonalizacaoProviderContext";
import { LoadingProvider, useLoading } from "@/context/LoadingContext";
import { SessionProvider, useUsuario } from "@/context/SessaoContext";
import { PortoesProvider } from "@/context/PortoesContext";
import { consumeSupabaseUrlAuthError, getSessionSafe, supabase } from "@/database/supabase";
import { iniciarSaude, marcarInicio, registrarErroDeTela } from "@/services/saude";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { estaNaAreaLogada } from "@/utils/areaLogada";
import { consumePendingRoute, setPendingRoute } from "@/utils/pendingRoute";
import { getProfileShellPalette } from "@/utils/profileShellTheme";
import { fixarIdiomaDaPagina } from "@/utils/idiomaDaPagina";
import { preloadIconFontsWithSwap } from "@/utils/preloadIconFonts";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Redirect, Stack, usePathname, useSegments, type ErrorBoundaryProps, type Href } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { LogBox, Platform, Pressable, Text, View } from "react-native";

// A âncora "(tabs)" garante, no celular, que o "voltar" de um link profundo caia
// nas abas. Na web ela montava a área logada DUAS vezes (#505): "/" existe em
// (auth) e em (tabs); abrindo em "/", a pilha nascia com a âncora (tabs) embaixo
// de (auth), e o <Redirect href="/(tabs)"> do VerificacaoDeRota empilhava um
// segundo (tabs) por cima — o primeiro ficava montado e escondido, buscando
// dados e contando telemetria em dobro. Na web o "voltar" é o histórico do
// navegador, então a âncora não faz falta.
export const unstable_settings = Platform.OS === "web" ? {} : {
  anchor: "(tabs)",
};

iniciarSaude();
preloadIconFontsWithSwap();
// Sem isto o navegador "traduzia" a página para português e congelava os textos (ver o arquivo).
if (Platform.OS === "web" && typeof document !== "undefined") fixarIdiomaDaPagina(document);

// Aviso de DESENVOLVIMENTO vindo da biblioteca, não do app: no Fabric, o
// `onHeaderHeightChange` do NativeStackView (@react-navigation/native-stack 7.3)
// chega do nativo antes de a tela montar, e o `setHeaderHeight` dele dispara
// "Can't perform a React state update on a component that hasn't mounted yet".
// A própria biblioteca documenta o bug do Fabric nesse trecho; a altura é
// recalculada quando a tela monta. O aviso vermelho cobria a barra de abas a cada
// tela empilhada (Tópico, Notificações, Perfil). As versões vêm travadas pelo
// Expo SDK 54, então a saída é silenciar SÓ esta mensagem até a atualização do SDK.
// Cuidado: o LogBox filtra pelo texto, então um bug nosso com o mesmo texto
// também some daqui — ele continua no terminal do Metro.
LogBox.ignoreLogs(["Can't perform a React state update on a component that hasn't mounted yet"]);

// O expo-router usa este export como limite de erro da rota. Sem ele, a tela do roteador mostra o
// erro cru em inglês, e nada fica registrado.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    registrarErroDeTela(error);
  }, [error]);
  // Fora dos provedores não há aluno: sem perfil, a paleta devolve o neutro do sistema.
  const palette = getProfileShellPalette(null);
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 24, backgroundColor: palette.background }}>
      <Text style={{ color: palette.text, fontSize: 20, fontWeight: "600", textAlign: "center" }}>Algo deu errado nesta tela</Text>
      <Text style={{ color: palette.textMuted, textAlign: "center" }}>Seu progresso continua guardado.</Text>
      <Pressable accessibilityRole="button" onPress={() => void retry()} style={{ borderRadius: 10, borderWidth: 1, borderColor: palette.accent, backgroundColor: palette.surfaceElevated, paddingHorizontal: 18, paddingVertical: 12 }}>
        <Text style={{ color: palette.text, fontWeight: "600" }}>Tentar de novo</Text>
      </Pressable>
    </View>
  );
}

function LoadingOverlay() {
  const { loading } = useLoading();
  const { carregando, autenticado } = useUsuario();
  const segments = useSegments();
  const inAuthGroup = segments[0] === "(auth)";
  const blockBySession = carregando && !autenticado;
  const blockByGlobalLoading = loading && (!autenticado || inAuthGroup);
  if (!blockByGlobalLoading && !blockBySession) return null;
  return <LoadingScreen forceShow />;
}

function AuthenticatedRedirect() {
  // Consuma uma vez por transição, não a cada render durante a hidratação.
  const [destination] = useState(() => consumePendingRoute() ?? "/(tabs)");
  return <Redirect href={destination as Href} />;
}

function VerificacaoDeRota() {
  const segments = useSegments();
  const pathname = usePathname();
  const { usuario, autenticado, carregando } = useUsuario();
  const { showDialog } = useDialog();

  useEffect(() => {
    // Token invalido/expirado na URL (link de confirmacao vencido, consentimento
    // OAuth negado etc.): sem isso o aluno so via a sessao nao se estabelecer,
    // sem nenhuma pista do motivo.
    const urlError = consumeSupabaseUrlAuthError();
    if (urlError) {
      showDialog({ title: "Não foi possível entrar", description: urlError, tone: "error" });
    }
  }, [showDialog]);

  console.log("[VerificacaoDeRota] Carregando:", carregando, "Usuario:", !!usuario, "Autenticado:", autenticado);

  if (carregando && !autenticado) return null;

  const currentGroup = segments[0];
  const inAuthGroup = currentGroup === "(auth)";
  // As abas e a tela da missão-desafio, que mora na pilha raiz (`app/desafio/[id].tsx`).
  const inTabsGroup = estaNaAreaLogada(currentGroup);

  if (autenticado && inTabsGroup) return null;
  if (!autenticado && inAuthGroup) return null;

  // `<Redirect>` troca a rota (e a URL, na web) de forma sincrona durante o
  // render — diferente do `router.replace` num useEffect, que so navegava
  // depois do commit e deixava a barra de enderecos presa na rota protegida
  // (issue #27).
  if (autenticado) {
    return <AuthenticatedRedirect />;
  }

  if (inTabsGroup && pathname) {
    setPendingRoute(pathname);
  }
  return <Redirect href="/(auth)" />;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [sessionChecked, setSessionChecked] = useState(false);

  useEffect(() => {
    const verificarSessao = async () => {
      try {
        const session = await getSessionSafe();
        console.log("[RootLayout] Sessao inicial verificada:", !!session);
      } catch (error) {
        console.warn("[RootLayout] Falha ao verificar sessao inicial:", error);
      } finally {
        setSessionChecked(true);
      }
    };

    void verificarSessao();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("[RootLayout] Mudanca no estado de autenticacao:", event, !!session);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  if (sessionChecked) marcarInicio();

  if (!sessionChecked) {
    return (
      <View style={{ flex: 1 }}>
        <LoadingState title="Preparando sessão" message="Validando suas credenciais..." />
      </View>
    );
  }

  return (
    <RaizDeGestos style={{ flex: 1 }}>
      <StatusBar style="light" />
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <LoadingProvider>
          <SessionProvider>
            <PersonalizacaoProviderProvider>
            <PortoesProvider>
            <DialogProvider>
              <LoadingOverlay />
              <VerificacaoDeRota />
              <RolagemDoPerfil />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="(auth)" />
                {/* Fora das abas de propósito: o "Resolver" do rastreador (Trilha) e o da aba
                    Social abrem a mesma tela, e dentro da Social o push passava por cima do
                    cadeado da aba. A âncora "(tabs)" deixa as abas embaixo num link direto. */}
                <Stack.Screen name="desafio/[id]" options={{ headerShown: true, title: "Missão", headerBackTitle: "Voltar" }} />
                {/* A Arena também mora aqui, em tela cheia e sem cabeçalho: o lobby e a partida são
                    telas de jogo, com o cenário do perfil e o próprio botão de voltar. */}
                <Stack.Screen name="arena/index" options={{ animation: "fade_from_bottom" }} />
                <Stack.Screen name="arena/[id]" options={{ animation: "fade" }} />
                {/* Os jogos da guilda montados em etapas (criar, convidar, desafio), no mesmo cenário. */}
                <Stack.Screen name="guilda/desafio" options={{ animation: "fade_from_bottom" }} />
                <Stack.Screen name="guilda/editar" options={{ animation: "fade_from_bottom" }} />
                <Stack.Screen name="guilda/convidar" options={{ animation: "fade_from_bottom" }} />
              </Stack>
              <TelemetryConsentGate />
              {/* Por ultimo: a versao minima (#195) fica por cima de tudo, ate do consentimento. */}
              <AtualizacaoObrigatoriaGate />
            </DialogProvider>
            </PortoesProvider>
            </PersonalizacaoProviderProvider>
          </SessionProvider>
        </LoadingProvider>
      </ThemeProvider>
    </RaizDeGestos>
  );
}
