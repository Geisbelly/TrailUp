import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";

import { ProfileArtwork } from "@/components/ProfileArtwork";
import { journeyObjects } from "@/constants/designAssets";
import { emblemaDaGuilda } from "@/services/social/emblemaDaGuilda";

/**
 * Sem `emblema`, é o desenho de "guildas" em geral (cabeçalho da seção, faixa sem logo). Com
 * ele, é o emblema que AQUELA guilda escolheu, na cor pedida: era sempre o mesmo desenho, e as
 * cinco opções do editor saíam iguais (achado 29).
 */
export function GuildIcon({
  size = 28,
  color,
  emblema,
}: {
  color: string;
  size?: number;
  emblema?: string | null;
}) {
  if (emblema !== undefined) {
    const e = emblemaDaGuilda(emblema);
    return <MaterialCommunityIcons name={e.icone as never} size={size} color={color} accessibilityLabel={`Emblema ${e.nome}`} />;
  }
  return (
    <ProfileArtwork source={journeyObjects.community} color="#ffffff" width={size} />
  );
}

export function AchievementIcon({
  size = 24,
}: {
  color: string;
  size?: number;
}) {
  return (
    <ProfileArtwork source={journeyObjects.gold} color="#ffffff" width={size} />
  );
}
