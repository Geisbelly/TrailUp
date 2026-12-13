import { useLocalSearchParams } from "expo-router";
import React from "react";
import { TelaDeConvidar } from "@/components/guilda/TelaDeConvidar";

/** Convidar colegas para a guilda, com busca e várias pessoas de uma vez. Na pilha raiz, fora das abas, como a Arena. */
export default function GuildaTela() {
  const { classe, guilda } = useLocalSearchParams<{ classe?: string; guilda?: string }>();
  return <TelaDeConvidar classeDaRota={classe} guildaId={guilda} />;
}
