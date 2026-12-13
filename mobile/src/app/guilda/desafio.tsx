import { useLocalSearchParams } from "expo-router";
import React from "react";
import { TelaDoDesafioDaGuilda } from "@/components/guilda/TelaDoDesafioDaGuilda";

/** O desafio da guilda em etapas, fora do chat. Na pilha raiz, fora das abas, como a Arena. */
export default function GuildaTela() {
  const { classe, guilda } = useLocalSearchParams<{ classe?: string; guilda?: string }>();
  return <TelaDoDesafioDaGuilda classeDaRota={classe} guildaId={guilda} />;
}
