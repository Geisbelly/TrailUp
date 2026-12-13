import React from "react";
import { Image, type ImageStyle, type StyleProp } from "react-native";

import { GuildIcon } from "@/assets/social/guild-icons";
import { useUrlDeImagem } from "@/hooks/useFonteDeImagem";

/**
 * A marca de uma guilda: a logo, quando há uma, e o emblema, quando não. A logo enviada pelo app é
 * uma referência privada do Storage (`perfil_fotos/...`) e é assinada aqui; endereço da internet
 * passa como veio. Enquanto a assinatura não volta, aparece o emblema.
 */
export function MarcaDaGuilda({ logoUrl, emblema, color, size, style }: {
  logoUrl: string | null | undefined;
  emblema: string | null | undefined;
  color: string;
  size: number;
  style?: StyleProp<ImageStyle>;
}) {
  const url = useUrlDeImagem(logoUrl ?? null);
  return url ? <Image source={{ uri: url }} style={style} /> : <GuildIcon emblema={emblema ?? null} color={color} size={size} />;
}
