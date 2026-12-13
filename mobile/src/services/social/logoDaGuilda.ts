import * as ImagePicker from "expo-image-picker";

import { supabase } from "@/database/supabase";
import { nomeDoArquivoDaLogo, textoDaRef } from "@/utils/fotoPerfil";

export type ResultadoDaLogo =
  | { ok: true; ref: string; previa: string }
  | { ok: false; motivo: "cancelado" | "sem_permissao" | "falhou" };

/**
 * Escolhe uma imagem do aparelho (quadrada) e a sobe como logo da guilda. Devolve a referência
 * `perfil_fotos/<uid>/guilda-<agora>.<ext>`, que vai para `guildas.logo_url` como a foto do aluno
 * vai para `alunos.foto_url`, e o arquivo local para a prévia.
 */
export async function escolherESubirLogoDaGuilda(uid: string): Promise<ResultadoDaLogo> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== "granted") return { ok: false, motivo: "sem_permissao" };
  const escolha = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"] as any,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.85,
  });
  if (escolha.canceled || !escolha.assets?.length) return { ok: false, motivo: "cancelado" };
  const previa = escolha.assets[0].uri;
  try {
    const resposta = await fetch(previa);
    const mime = resposta.headers.get("content-type") || escolha.assets[0].mimeType || "image/jpeg";
    const arquivo = new Uint8Array(await resposta.arrayBuffer());
    const caminho = nomeDoArquivoDaLogo(uid, mime, Date.now());
    const { data, error } = await supabase.storage
      .from("perfil_fotos")
      .upload(caminho, arquivo, { contentType: mime, upsert: false });
    if (error || !data?.path) throw error ?? new Error("upload sem caminho");
    return { ok: true, ref: textoDaRef({ bucket: "perfil_fotos", caminho: data.path }), previa };
  } catch {
    return { ok: false, motivo: "falhou" };
  }
}
