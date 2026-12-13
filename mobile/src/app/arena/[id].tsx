import { useLocalSearchParams } from "expo-router";
import React from "react";
import { TelaDaPartida } from "@/components/arena/TelaDaPartida";

/** A partida da Arena (`/arena/<id>`): jogar, esperar os outros e ver o resultado. */
export default function ArenaPartidaTela() {
  const { id, classe, novo } = useLocalSearchParams<{ id: string; classe?: string; novo?: string }>();
  return <TelaDaPartida key={id} id={String(id)} classeDaRota={classe} recemCriada={novo === "1"} />;
}
