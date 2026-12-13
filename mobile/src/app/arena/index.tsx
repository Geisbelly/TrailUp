import { useLocalSearchParams } from "expo-router";
import React from "react";
import { TelaDoLobby } from "@/components/arena/TelaDoLobby";

/**
 * O lobby da Arena, na pilha raiz e fora das abas, como `desafio/[id]`: é uma tela de jogo, de
 * tela cheia, e não um modal por cima da aba Social. `formato` e `adversario` vêm do "Desafiar" do
 * cartão do amigo e da revanche.
 */
export default function ArenaLobbyTela() {
  const { classe, formato, adversario } = useLocalSearchParams<{ classe?: string; formato?: string; adversario?: string }>();
  return <TelaDoLobby classeDaRota={classe} formatoInicial={formato} adversarioInicial={adversario} />;
}
