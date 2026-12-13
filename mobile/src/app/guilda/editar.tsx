import { useLocalSearchParams } from "expo-router";
import React from "react";
import { TelaDaGuilda } from "@/components/guilda/TelaDaGuilda";

/** Criar (sem `guilda`) ou editar a guilda, em etapas. Na pilha raiz, fora das abas, como a Arena. */
export default function GuildaTela() {
  const { classe, guilda } = useLocalSearchParams<{ classe?: string; guilda?: string }>();
  return <TelaDaGuilda classeDaRota={classe} guildaId={guilda} />;
}
