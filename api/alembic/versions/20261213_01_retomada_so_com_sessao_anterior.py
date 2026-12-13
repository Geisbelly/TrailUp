"""A retomada do login não sai no primeiro acesso

A retomada (`retomada_login`) é a notificação de "de volta": "Bom te ver de volta, {nome}!",
"{guia} guardou o seu lugar na trilha". `notificacoes_registrar_login` grava a sessão do login e só
depois chama `notificacoes_processar_rotinas(aluno, 'login')`, que põe a retomada na fila sem olhar se
houve sessão antes. No primeiro acesso o aluno recebia "Bom te ver de volta" sem nunca ter vindo
(achado 24 dos testes manuais dos jogos, 12/12, conta nova do Aluno QA Tres).

Agora, quando a pendente da retomada entra na fila e o aluno tem **um login só** em
`aluno_sessoes_app` (o que acabou de ser gravado), ela entra como `suprimida`, com
`contexto.suprimida_por = 'primeiro_acesso'`. A chave de dedupe do dia fica ocupada, então a retomada
não tenta de novo no mesmo dia, e a do dia seguinte sai normalmente, porque aí já há sessão anterior.
Conta só `origem = 'login'`: é a origem que `notificacoes_registrar_login` grava, e a única no banco hoje.

**Por que um gatilho, e não mexer em `notificacoes_processar_rotinas`:** o mesmo motivo da
`20261121_03`. A função foi redefinida por várias migrações, e copiá-la para acrescentar três linhas
colaria cópia velha por cima de quem a mexeu depois. O gatilho age só na inserção da pendente.

Ordem dos gatilhos BEFORE INSERT da fila (alfabética): `trg_notificacoes_pendentes_retomada_primeiro`
roda depois de `..._revisao_cede` (que só olha a revisão diária) e antes de `..._texto`, que continua
escrevendo o texto. A linha suprimida guarda o texto que teria saído, para a análise.

Nunca derruba quem escreve: falha vira `WARNING` e a retomada segue como antes.

Revision ID: 20261213_01
Revises: 20261125_01
Create Date: 2026-12-13
"""

from alembic import op

revision = "20261213_01"
down_revision = "20261125_01"
branch_labels = None
depends_on = None

FUNCAO = """
CREATE OR REPLACE FUNCTION public.notificacoes_retomada_pula_primeiro_acesso()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $fn$
BEGIN
  IF NEW.aluno_id IS NULL OR NEW.tipo <> 'retomada_login' OR NEW.sugestao_id IS NOT NULL
     OR NEW.status <> 'pendente' THEN
    RETURN NEW;
  END IF;
  BEGIN
    -- O login de agora ja foi gravado: menos de dois logins e' o primeiro acesso.
    IF (SELECT count(*) FROM aluno_sessoes_app s
         WHERE s.aluno_id = NEW.aluno_id AND s.origem = 'login') < 2 THEN
      NEW.status := 'suprimida';
      NEW.contexto := COALESCE(NEW.contexto, '{}'::jsonb)
                      || jsonb_build_object('suprimida_por', 'primeiro_acesso');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING USING MESSAGE = 'notificacoes_retomada_pula_primeiro_acesso: retomada mantida: ' || SQLERRM;
  END;
  RETURN NEW;
END;
$fn$;

REVOKE ALL ON FUNCTION public.notificacoes_retomada_pula_primeiro_acesso() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_notificacoes_pendentes_retomada_primeiro ON public.notificacoes_pendentes;
CREATE TRIGGER trg_notificacoes_pendentes_retomada_primeiro
  BEFORE INSERT ON public.notificacoes_pendentes
  FOR EACH ROW EXECUTE FUNCTION public.notificacoes_retomada_pula_primeiro_acesso();
"""


def upgrade() -> None:
    op.execute(FUNCAO)


def downgrade() -> None:
    op.execute(
        "DROP TRIGGER IF EXISTS trg_notificacoes_pendentes_retomada_primeiro ON public.notificacoes_pendentes"
    )
    op.execute("DROP FUNCTION IF EXISTS public.notificacoes_retomada_pula_primeiro_acesso()")
