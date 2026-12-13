"""O desafio da guilda vale para o tópico escolhido

`guilda_desafio_criar` não recebia tópico: sorteava entre as questões liberadas de **todos** os
tópicos da turma. O painel antigo do chat deixava escolher o tópico, mas todo botão criava o mesmo
desafio (achado 28 dos testes manuais dos jogos, 12/12). A tela em etapas do #1261 tirou a escolha
falsa; esta migration faz a escolha valer.

**O que muda:** o parâmetro novo `p_topico_id bigint DEFAULT NULL`.
- `NULL` (ou não mandado) é o comportamento de antes: qualquer tópico liberado da turma.
- Com tópico, ele precisa ser da turma da guilda (`guilda_desafio_topico_invalido`), e o sorteio só
  pega questões dele. Tópico sem questão liberada cai no mesmo `guilda_sem_questoes_liberadas` de antes.
- O tópico vai para `configuracao.topico_id` do desafio, para a mensagem do chat e para o retorno.

**Por que `DROP` + `CREATE`, e não `CREATE OR REPLACE`:** acrescentar parâmetro cria uma segunda
função com o mesmo nome. Como todos os parâmetros novos têm padrão, a chamada de sempre (sem
`p_topico_id`) casaria com as duas e o Postgres recusaria por ambiguidade. As permissões voltam
iguais às de antes: EXECUTE só para `authenticated` e `service_role` (o `CREATE` dá EXECUTE a
`PUBLIC`, e o Supabase dá a `anon` por padrão; os dois são revogados).

O corpo é o da `20261110_06` (conferido contra o dev em 13/12), com quatro trocas, cada uma
conferida por `_trocar`: a assinatura, a checagem do tópico, o filtro nos dois sorteios e o tópico em
`configuracao`, na mensagem e no retorno.

Revision ID: 20261213_02
Revises: 20261213_01
Create Date: 2026-12-13
"""

from alembic import op

revision = "20261213_02"
down_revision = "20261213_01"
branch_labels = None
depends_on = None

ASSINATURA_ANTES = "public.guilda_desafio_criar(uuid, text, integer, text, text, text, uuid)"
ASSINATURA_NOVA = "public.guilda_desafio_criar(uuid, text, integer, text, text, text, uuid, bigint)"

ANTES = r"""
CREATE OR REPLACE FUNCTION public.guilda_desafio_criar(p_guilda_id uuid, p_modo text DEFAULT 'todos'::text, p_quantidade integer DEFAULT 3, p_dificuldade text DEFAULT 'normal'::text, p_consequencia text DEFAULT 'ranqueada'::text, p_formato text DEFAULT 'guilda'::text, p_aliado uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_g public.guildas%ROWTYPE;
  v_id uuid;
  v_qids bigint[];
  v_q bigint;
  v_i integer := 0;
  v_modo text := lower(btrim(COALESCE(p_modo, 'todos')));
  v_dif text := lower(btrim(COALESCE(p_dificuldade, 'normal')));
  v_cons text := lower(btrim(COALESCE(p_consequencia, 'ranqueada')));
  v_formato text := lower(btrim(COALESCE(p_formato, 'guilda')));
  v_params jsonb;
  v_jogadores integer;
BEGIN
  SELECT * INTO v_g
    FROM public.guildas
   WHERE id = p_guilda_id
     AND ativa
     AND EXISTS (
       SELECT 1 FROM public.guilda_membros
        WHERE guilda_id = p_guilda_id AND aluno_id = auth.uid() AND left_at IS NULL
     );
  IF NOT FOUND THEN
    RAISE EXCEPTION 'guilda_desafio_invalido';
  END IF;

  IF v_modo NOT IN ('todos', 'velocidade', 'precisao') THEN
    -- A lista e a da TABELA (`guilda_desafios_modo_check`). A da fase 7 incluia `duelo` e
    -- `duplo`, que a tabela recusa: pedi-los passava a validacao e estourava 23514 no INSERT.
    RAISE EXCEPTION 'guilda_desafio_invalido';
  END IF;
  IF v_formato NOT IN ('guilda', 'dupla', 'solo', 'turma') THEN
    RAISE EXCEPTION 'guilda_desafio_formato_invalido';
  END IF;
  IF v_formato = 'dupla' THEN
    -- Sem aliado, `dupla` seria `solo` com outro nome. Recusa alto em vez de criar errado.
    IF p_aliado IS NULL THEN
      RAISE EXCEPTION 'guilda_desafio_aliado_obrigatorio';
    END IF;
    IF p_aliado = auth.uid() THEN
      RAISE EXCEPTION 'guilda_desafio_aliado_invalido';
    END IF;
    IF NOT public.guilda_e_colega(p_aliado, v_g.classe_id) THEN
      RAISE EXCEPTION 'guilda_desafio_aliado_fora_da_turma';
    END IF;
  ELSIF p_aliado IS NOT NULL THEN
    -- Aliado em formato que nao o usa: recusa, para nao ser ignorado em silencio.
    RAISE EXCEPTION 'guilda_desafio_aliado_invalido';
  END IF;
  IF v_dif NOT IN ('normal', 'dificil') THEN
    RAISE EXCEPTION 'guilda_desafio_dificuldade_invalida';
  END IF;
  IF v_cons NOT IN ('treino', 'ranqueada', 'evento') THEN
    RAISE EXCEPTION 'guilda_desafio_consequencia_invalida';
  END IF;

  IF v_dif = 'dificil' THEN
    SELECT array_agg(s.id ORDER BY s.preferida DESC, random()) INTO v_qids
      FROM (
        SELECT q.id,
               public.fn_questao_peso_dificuldade(q.dificuldade)
                 >= public.fn_questao_peso_dificuldade(
                      (SELECT valor FROM public.app_config WHERE chave = 'desafio_dificuldade_min')
                    ) AS preferida
          FROM public.questoes q
          JOIN public.atividades a ON a.id = q.atividade_id
          JOIN public.topicos t ON t.id = a.topico_id
         WHERE t.classe_id = v_g.classe_id AND public.fn_questao_liberada(q.id)
           AND public.fn_questao_cabe_no_desafio(q.id)
      ) s;
  ELSE
    SELECT array_agg(id ORDER BY random()) INTO v_qids FROM (
      SELECT q.id FROM public.questoes q
        JOIN public.atividades a ON a.id = q.atividade_id
        JOIN public.topicos t ON t.id = a.topico_id
       WHERE t.classe_id = v_g.classe_id AND public.fn_questao_liberada(q.id)
           AND public.fn_questao_cabe_no_desafio(q.id) LIMIT 30) s;
  END IF;
  IF COALESCE(array_length(v_qids, 1), 0) = 0 THEN
    RAISE EXCEPTION 'guilda_sem_questoes_liberadas';
  END IF;
  v_qids := v_qids[1:GREATEST(1, LEAST(p_quantidade, 10))];

  INSERT INTO public.guilda_desafios (
    guilda_id, classe_id, criado_por, formato, modo, titulo, configuracao,
    dificuldade, consequencia
  ) VALUES (
    -- `guilda_desafios_guilda_do_formato` exige `(formato = 'guilda') = (guilda_id IS NOT
    -- NULL)`: fora do formato guilda o desafio nasce SEM guilda, e ela fica sendo apenas o
    -- lugar de onde ele foi anunciado.
    CASE WHEN v_formato = 'guilda' THEN p_guilda_id ELSE NULL END,
    v_g.classe_id, auth.uid(), v_formato, v_modo,
    CASE v_formato WHEN 'guilda' THEN 'Desafio da guilda'
                   WHEN 'turma'  THEN 'Desafio da turma'
                   WHEN 'dupla'  THEN 'Desafio em dupla'
                   ELSE 'Desafio solo' END,
    jsonb_build_object('quantidade', array_length(v_qids, 1)),
    v_dif, v_cons
  ) RETURNING id INTO v_id;

  FOREACH v_q IN ARRAY v_qids LOOP
    v_i := v_i + 1;
    INSERT INTO public.guilda_desafio_questoes (desafio_id, questao_id, ordem)
    VALUES (v_id, v_q, v_i);
  END LOOP;

  -- Quem joga, por formato. Todos na EQUIPE 1 e `aceito`: nao existe fluxo de aceite no
  -- caminho vivo (`arena_convite_responder` nao e chamada por cliente nenhum), e com
  -- `convidado` o fechamento automatico da fase 8 -- que conta so `aceito` -- fecharia o
  -- desafio sem o parceiro.
  IF v_formato = 'guilda' THEN
    INSERT INTO public.desafio_participantes (desafio_id, aluno_id, equipe, estado, respondido_em)
    SELECT v_id, m.aluno_id, 1, 'aceito', now()
      FROM public.guilda_membros m
     WHERE m.guilda_id = p_guilda_id AND m.left_at IS NULL AND m.aluno_id IS NOT NULL
    ON CONFLICT DO NOTHING;
  ELSIF v_formato = 'turma' THEN
    INSERT INTO public.desafio_participantes (desafio_id, aluno_id, equipe, estado, respondido_em)
    SELECT v_id, ca.aluno_id, 1, 'aceito', now()
      FROM public.classe_aluno ca
     WHERE ca.classe_id = v_g.classe_id AND ca.aluno_id IS NOT NULL
    ON CONFLICT DO NOTHING;
  ELSIF v_formato = 'dupla' THEN
    INSERT INTO public.desafio_participantes (desafio_id, aluno_id, equipe, estado, respondido_em)
    VALUES (v_id, auth.uid(), 1, 'aceito', now()), (v_id, p_aliado, 1, 'aceito', now())
    ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO public.desafio_participantes (desafio_id, aluno_id, equipe, estado, respondido_em)
    VALUES (v_id, auth.uid(), 1, 'aceito', now())
    ON CONFLICT DO NOTHING;
  END IF;
  GET DIAGNOSTICS v_jogadores = ROW_COUNT;

  v_params := public.fn_desafio_params_efetivos(v_dif);

  INSERT INTO public.guilda_mensagens (guilda_id, classe_id, autor_id, tipo, texto, conteudo)
  VALUES (
    p_guilda_id, v_g.classe_id, auth.uid(), 'desafio', 'Um novo desafio foi lançado!',
    jsonb_build_object(
      'id', v_id, 'modo', v_modo, 'quantidade', array_length(v_qids, 1),
      'dificuldade', v_dif, 'consequencia', v_cons, 'params', v_params
    )
  );

  RETURN jsonb_build_object(
    'id', v_id,
    'modo', v_modo,
    'formato', v_formato,
    'quantidade', array_length(v_qids, 1),
    'dificuldade', v_dif,
    'consequencia', v_cons,
    'jogadores', v_jogadores,
    'params', v_params
  );
END
$function$;
"""


def _trocar(sql: str, trocas: list[tuple[str, str, int]]) -> str:
    for velho, novo, vezes in trocas:
        if sql.count(velho) != vezes:
            raise RuntimeError(f"20261213_02: esperava {vezes}x {velho[:60]!r}, achei {sql.count(velho)}")
        sql = sql.replace(velho, novo)
    return sql


NOVA = _trocar(ANTES, [
    (
        "p_aliado uuid DEFAULT NULL::uuid)\n RETURNS jsonb",
        "p_aliado uuid DEFAULT NULL::uuid, p_topico_id bigint DEFAULT NULL::bigint)\n RETURNS jsonb",
        1,
    ),
    (
        "  IF v_dif = 'dificil' THEN\n",
        "  -- O tópico escolhido tem de ser da turma da guilda; NULL é qualquer tópico liberado.\n"
        "  IF p_topico_id IS NOT NULL AND NOT EXISTS (\n"
        "    SELECT 1 FROM public.topicos tt WHERE tt.id = p_topico_id AND tt.classe_id = v_g.classe_id\n"
        "  ) THEN\n"
        "    RAISE EXCEPTION 'guilda_desafio_topico_invalido';\n"
        "  END IF;\n\n"
        "  IF v_dif = 'dificil' THEN\n",
        1,
    ),
    (
        "WHERE t.classe_id = v_g.classe_id AND public.fn_questao_liberada(q.id)",
        "WHERE t.classe_id = v_g.classe_id AND (p_topico_id IS NULL OR t.id = p_topico_id)\n"
        "           AND public.fn_questao_liberada(q.id)",
        2,
    ),
    (
        "jsonb_build_object('quantidade', array_length(v_qids, 1)),",
        "jsonb_strip_nulls(jsonb_build_object('quantidade', array_length(v_qids, 1), 'topico_id', p_topico_id)),",
        1,
    ),
    (
        "'dificuldade', v_dif, 'consequencia', v_cons, 'params', v_params\n    )\n  );",
        "'dificuldade', v_dif, 'consequencia', v_cons, 'params', v_params,\n      'topico_id', p_topico_id\n    )\n  );",
        1,
    ),
    (
        "    'params', v_params\n  );\nEND",
        "    'params', v_params,\n    'topico_id', p_topico_id\n  );\nEND",
        1,
    ),
])


def _permissoes(assinatura: str) -> str:
    return (
        f"REVOKE ALL ON FUNCTION {assinatura} FROM PUBLIC, anon;\n"
        f"GRANT EXECUTE ON FUNCTION {assinatura} TO authenticated, service_role;\n"
    )


def upgrade() -> None:
    op.execute(f"DROP FUNCTION IF EXISTS {ASSINATURA_ANTES};")
    op.execute(NOVA)
    op.execute(_permissoes(ASSINATURA_NOVA))


def downgrade() -> None:
    op.execute(f"DROP FUNCTION IF EXISTS {ASSINATURA_NOVA};")
    op.execute(ANTES)
    op.execute(_permissoes(ASSINATURA_ANTES))
