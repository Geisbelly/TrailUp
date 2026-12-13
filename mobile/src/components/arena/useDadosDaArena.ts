import { useCallback, useEffect, useMemo, useState } from "react";
import { useUsuario } from "@/context/SessaoContext";
import { useMovimentoReduzido } from "@/hooks/useMovimentoReduzido";
import { Classe } from "@/models/Classe";
import { carregarGuildas } from "@/services/social/guildService";
import type { Guild } from "@/services/social/guildModel";
import { carregarSocial } from "@/services/social/socialService";
import type { SocialPerson } from "@/services/social/socialModel";
import { avisarFalha } from "@/services/saude/medicao";
import { perfilVisualDoAluno } from "@/utils/brainHex";
import { getProfileShellPalette } from "@/utils/profileShellTheme";
import type { Lutador } from "./pecas";

/**
 * O que as duas telas da Arena precisam além da partida: a turma, o perfil (cor e cenário), quem
 * sou eu, os colegas (rosto, perfil e se estão online) e as guildas. As mesmas leituras que a aba
 * Social faz (`carregarSocial`, `carregarGuildas`), sem passar pela API.
 *
 * A turma vem do parâmetro `classe` da rota (a aba Social sempre o manda); sem ele, a primeira
 * matrícula, como faz a aba Social. A Trilha não serve aqui: estas telas moram na pilha raiz, fora
 * das abas, e o `TrilhaProvider` é das abas.
 */
export function useDadosDaArena(classeDaRota: string | string[] | undefined) {
  const { usuario } = useUsuario();
  const reduzido = useMovimentoReduzido();
  const profile = perfilVisualDoAluno(usuario);
  const palette = getProfileShellPalette(profile);
  const daRota = Number(Array.isArray(classeDaRota) ? classeDaRota[0] : classeDaRota);
  const [daMatricula, setDaMatricula] = useState(0);
  const classeId = daRota > 0 ? daRota : daMatricula;
  const meuId = usuario?.id ?? null;

  const [pessoas, setPessoas] = useState<SocialPerson[]>([]);
  const [guildas, setGuildas] = useState<Guild[]>([]);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    if (daRota > 0 || !meuId) return;
    let vivo = true;
    void Classe.listClasseIdsByAluno(meuId)
      .then((ids) => vivo && ids[0] && setDaMatricula(Number(ids[0])))
      .catch((e) => avisarFalha("arena/turma", "[Arena] Não foi possível resolver a turma:", e));
    return () => {
      vivo = false;
    };
  }, [daRota, meuId]);

  const recarregarGente = useCallback(async () => {
    if (classeId <= 0) return;
    try {
      const [social, g] = await Promise.all([carregarSocial(classeId), carregarGuildas(classeId)]);
      setPessoas([...social.friends, ...social.incoming, ...social.outgoing, ...social.candidates]);
      setGuildas(g);
    } catch (e) {
      avisarFalha("arena/gente", "[Arena] Falha ao carregar colegas e guildas:", e);
    } finally {
      setPronto(true);
    }
  }, [classeId]);

  useEffect(() => {
    void recarregarGente();
  }, [recarregarGente]);

  const eu: Lutador | null = useMemo(
    () => (meuId ? { alunoId: meuId, nome: "Você", perfil: profile, fotoUrl: usuario?.foto_url ?? null, online: true } : null),
    [meuId, profile, usuario?.foto_url],
  );

  /** O lutador de um id: eu, um colega da lista, ou só o nome que a partida trouxe. */
  const lutadorDe = useCallback(
    (alunoId: string | null, nomeDaPartida?: string): Lutador | null => {
      if (!alunoId) return null;
      if (alunoId === meuId && eu) return eu;
      const p = pessoas.find((x) => x.alunoId === alunoId);
      if (!p) return { alunoId, nome: nomeDaPartida ?? "Colega", perfil: null, fotoUrl: null };
      return { alunoId, nome: p.apelido ?? p.nome, perfil: p.perfilAtivo, fotoUrl: p.fotoUrl, online: p.online };
    },
    [eu, meuId, pessoas],
  );

  return { classeId, meuId, eu, profile, palette, reduzido, pessoas, guildas, pronto, lutadorDe, recarregarGente };
}
