type EnrolledClass = { classe_id: number; aluno_id: string };

/** Só confirma uma escolha explícita entre as matrículas do aluno atual. */
export function findSelectedClass<T extends EnrolledClass>(
  classes: readonly T[],
  classId: number | null | undefined,
  userId: string | null | undefined,
): T | null {
  if (!userId || classId == null) return null;
  return classes.find((item) => item.classe_id === classId && item.aluno_id === userId) ?? null;
}

/** Um link de tópico não pode abrir o conteúdo de outra turma após a escolha. */
export function isTopicOutsideSelectedClass(
  pathname: string,
  selectedClass: { topicos: readonly { id: number }[] },
): boolean {
  const match = pathname.match(/\/trilha\/([^/?#]+)/);
  if (!match || match[1] === "index") return false;
  const topicId = Number(match[1]);
  return !selectedClass.topicos.some((topic) => topic.id === topicId);
}

/**
 * A turma escolhida, guardada na sessão da aba (web). Recarregar a página apagava a escolha, e o
 * aluno caía de volta na escolha de turma no meio do Perfil ou da Trilha (achados 16 e 17 dos testes
 * dos jogos). A regra "o login exige escolha" continua: a sessão da aba morre com a aba, é por aluno
 * e é esquecida ao trocar de turma ou sair. No aparelho não há `sessionStorage`, e nada muda.
 */
type ArmazenamentoDaSessao = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function armazenamentoDaSessao(): ArmazenamentoDaSessao | null {
  try {
    const s = (globalThis as { sessionStorage?: ArmazenamentoDaSessao }).sessionStorage;
    return s && typeof s.getItem === "function" ? s : null;
  } catch {
    return null;
  }
}

const chaveDaTurmaDaSessao = (userId: string) => `@trailup/turma-da-sessao/${userId}`;

export function lerTurmaDaSessao(userId: string | null | undefined, armazenamento = armazenamentoDaSessao()): number | null {
  if (!userId || !armazenamento) return null;
  try {
    const valor = Number(armazenamento.getItem(chaveDaTurmaDaSessao(userId)));
    return Number.isInteger(valor) && valor > 0 ? valor : null;
  } catch {
    return null;
  }
}

export function gravarTurmaDaSessao(
  userId: string | null | undefined,
  classId: number | null | undefined,
  armazenamento = armazenamentoDaSessao(),
): void {
  if (!userId || !armazenamento) return;
  try {
    if (classId == null) armazenamento.removeItem(chaveDaTurmaDaSessao(userId));
    else armazenamento.setItem(chaveDaTurmaDaSessao(userId), String(classId));
  } catch {
    // Sessão cheia ou bloqueada: o aluno escolhe de novo depois de recarregar, como antes.
  }
}
